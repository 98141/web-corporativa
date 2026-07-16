import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import Button from "../common/Button/Button";
import Card from "../common/Card/Card";
import Input from "../common/Input/Input";
import Select from "../common/Select/Select";
import Textarea from "../common/Textarea/Textarea";
import { useToast } from "../../context/ToastContext";
import { getErrorMessage } from "../../services/api";
import {
  createQuoteRequest,
  listCategoriesRequest,
  listProductsRequest,
} from "../../services/quotes.service";
import {
  formatFileSizeMb,
  getErrorFields,
} from "../../utils/formErrors";
import "./QuoteForm.css";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ALLOWED_TYPES = ["application/pdf", "image/jpeg", "image/png", "image/webp"];
const ALLOWED_EXTENSIONS = [".pdf", ".jpg", ".jpeg", ".png", ".webp"];
const MAX_FILES = 3;
const MAX_FILE_SIZE = 5 * 1024 * 1024;

const INITIAL_FORM = {
  name: "",
  company: "",
  email: "",
  phone: "",
  city: "",
  country: "Colombia",
  category: "",
  product: "",
  formulaSource: "",
  estimatedQty: "",
  presentation: "",
  packagingType: "",
  hasBrandDesign: "",
  launchDate: "",
  description: "",
  dataProcessing: false,
  privacyPolicy: false,
};

const FIELD_ORDER = [
  "name",
  "company",
  "email",
  "phone",
  "city",
  "country",
  "category",
  "product",
  "formulaSource",
  "estimatedQty",
  "presentation",
  "packagingType",
  "hasBrandDesign",
  "launchDate",
  "description",
  "attachments",
  "dataProcessing",
  "privacyPolicy",
];

function todayIsoDate() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

function getExtension(filename = "") {
  const index = filename.lastIndexOf(".");
  return index >= 0 ? filename.slice(index).toLowerCase() : "";
}

function mapServerErrors(message = "") {
  const errors = {};
  const lower = message.toLowerCase();

  if (lower.includes("correo")) errors.email = message;
  else if (lower.includes("categoría") || lower.includes("categoria")) errors.category = message;
  else if (lower.includes("producto")) errors.product = message;
  else if (lower.includes("fórmula") || lower.includes("formula")) errors.formulaSource = message;
  else if (lower.includes("descripción") || lower.includes("descripcion")) errors.description = message;
  else if (lower.includes("tratamiento") || lower.includes("privacidad") || lower.includes("consent")) {
    errors.dataProcessing = message;
    errors.privacyPolicy = message;
  } else if (lower.includes("archivo") || lower.includes("adjunt")) {
    errors.attachments = message;
  }

  return errors;
}

function QuoteForm() {
  const { showSuccess, showWarning, showError } = useToast();
  const [searchParams] = useSearchParams();
  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [files, setFiles] = useState([]);
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const fieldRefs = useRef({});

  const selectedCategory = useMemo(
    () => categories.find((item) => item._id === form.category) || null,
    [categories, form.category]
  );

  useEffect(() => {
    let cancelled = false;

    async function loadCategories() {
      try {
        const response = await listCategoriesRequest();
        if (!cancelled) {
          setCategories(response.data || []);
        }
      } catch (error) {
        if (!cancelled) {
          showError(getErrorMessage(error, "No fue posible cargar las categorías"));
        }
      }
    }

    loadCategories();

    return () => {
      cancelled = true;
    };
  }, [showError]);

  useEffect(() => {
    let cancelled = false;

    async function loadProducts() {
      if (!selectedCategory?.slug) {
        setProducts([]);
        return;
      }

      try {
        const response = await listProductsRequest(selectedCategory.slug);
        if (!cancelled) {
          setProducts(response.data || []);
        }
      } catch (error) {
        if (!cancelled) {
          showError(getErrorMessage(error, "No fue posible cargar los productos"));
          setProducts([]);
        }
      }
    }

    loadProducts();

    return () => {
      cancelled = true;
    };
  }, [selectedCategory, showError]);

  useEffect(() => {
    let cancelled = false;
    const productSlug =
      searchParams.get("producto") ||
      // Compat D-005: #cotizacion?producto=slug
      (() => {
        const hash = window.location.hash || "";
        const match = hash.match(/[?&]producto=([^&]+)/);
        return match ? decodeURIComponent(match[1]) : null;
      })();

    async function preselectProduct() {
      if (!productSlug || categories.length === 0) {
        return;
      }

      try {
        for (const category of categories) {
          const response = await listProductsRequest(category.slug, {
            skipLoading: true,
          });
          const match = (response.data || []).find(
            (item) => item.slug === productSlug
          );

          if (match && !cancelled) {
            setForm((current) => ({
              ...current,
              category: category._id,
              product: match._id,
            }));

            const section = document.getElementById("cotizacion");
            if (section) {
              section.scrollIntoView({ behavior: "smooth", block: "start" });
            }
            break;
          }
        }
      } catch {
        // Si el slug no existe o falla la carga, se ignora sin romper el formulario.
      }
    }

    preselectProduct();

    return () => {
      cancelled = true;
    };
  }, [categories, searchParams]);

  function setFieldRef(name) {
    return (node) => {
      fieldRefs.current[name] = node;
    };
  }

  function updateField(name, value) {
    setForm((current) => {
      const next = { ...current, [name]: value };
      if (name === "category") {
        next.product = "";
      }
      return next;
    });
    setErrors((current) => {
      if (!current[name]) return current;
      const next = { ...current };
      delete next[name];
      return next;
    });
  }

  function validateClient() {
    const nextErrors = {};

    if (!form.name.trim()) nextErrors.name = "El nombre es obligatorio";
    if (!form.company.trim()) nextErrors.company = "La empresa es obligatoria";
    if (!EMAIL_REGEX.test(form.email.trim())) nextErrors.email = "El correo no es válido";
    if (!form.phone.trim()) nextErrors.phone = "El teléfono es obligatorio";
    if (!form.category) nextErrors.category = "La categoría es obligatoria";
    if (!form.formulaSource) {
      nextErrors.formulaSource = "Selecciona el origen de la fórmula";
    }
    if (!form.description.trim()) {
      nextErrors.description = "La descripción es obligatoria";
    } else if (form.description.trim().length > 2000) {
      nextErrors.description = "La descripción no puede superar 2000 caracteres";
    }

    if (form.launchDate) {
      if (form.launchDate < todayIsoDate()) {
        nextErrors.launchDate = "La fecha de lanzamiento no puede ser pasada";
      }
    }

    if (!form.dataProcessing || !form.privacyPolicy) {
      nextErrors.dataProcessing = "Debes aceptar la política de tratamiento de datos";
      nextErrors.privacyPolicy = "Debes aceptar la política de tratamiento de datos";
    }

    if (files.length > MAX_FILES) {
      nextErrors.attachments = "Puedes adjuntar máximo 3 archivos";
    }

    setErrors(nextErrors);
    return nextErrors;
  }

  function focusFirstError(nextErrors) {
    const firstKey = FIELD_ORDER.find((key) => nextErrors[key]);
    const node = fieldRefs.current[firstKey];
    if (!node) {
      return;
    }

    if (
      typeof node.focus === "function" &&
      node.tagName !== "FIELDSET" &&
      node.tagName !== "LABEL" &&
      node.tagName !== "DIV"
    ) {
      node.focus();
      return;
    }

    const focusable = node.querySelector?.("input, select, textarea, button");
    focusable?.focus();
  }

  function addFiles(fileList) {
    const incoming = Array.from(fileList || []);
    const nextErrors = { ...errors };
    delete nextErrors.attachments;

    const valid = [];
    const rejected = [];

    for (const file of incoming) {
      const extension = getExtension(file.name);
      const typeOk = ALLOWED_TYPES.includes(file.type);
      const extensionOk = ALLOWED_EXTENSIONS.includes(extension);

      if (!typeOk || !extensionOk) {
        rejected.push(
          `${file.name} — formato no permitido. Usa PDF, JPG, PNG o WEBP.`
        );
        continue;
      }

      if (file.size > MAX_FILE_SIZE) {
        rejected.push(
          `${file.name} — supera 5MB (pesa ${formatFileSizeMb(file.size)}MB). Reduce su peso e intenta de nuevo.`
        );
        continue;
      }

      valid.push(file);
    }

    setFiles((current) => {
      const available = Math.max(0, MAX_FILES - current.length);
      const accepted = valid.slice(0, available);

      if (valid.length > available || current.length + valid.length > MAX_FILES) {
        rejected.push(
          `Máximo ${MAX_FILES} archivos por envío. Quita alguno antes de agregar más.`
        );
      }

      if (rejected.length) {
        nextErrors.attachments = rejected.join(" ");
      }

      setErrors(nextErrors);
      return [...current, ...accepted];
    });
  }

  function removeFile(index) {
    setFiles((current) => current.filter((_, i) => i !== index));
    setErrors((current) => {
      if (!current.attachments) return current;
      const next = { ...current };
      delete next.attachments;
      return next;
    });
  }

  async function handleSubmit() {
    const nextErrors = validateClient();
    if (Object.keys(nextErrors).length > 0) {
      focusFirstError(nextErrors);
      return;
    }

    setSubmitting(true);

    try {
      const payload = new FormData();
      payload.append("contact[name]", form.name.trim());
      payload.append("contact[company]", form.company.trim());
      payload.append("contact[email]", form.email.trim());
      payload.append("contact[phone]", form.phone.trim());
      if (form.city.trim()) payload.append("contact[city]", form.city.trim());
      payload.append("contact[country]", form.country.trim() || "Colombia");
      payload.append("project[category]", form.category);
      if (form.product) payload.append("project[product]", form.product);
      payload.append("project[formulaSource]", form.formulaSource);
      if (form.estimatedQty.trim()) {
        payload.append("project[estimatedQty]", form.estimatedQty.trim());
      }
      if (form.presentation.trim()) {
        payload.append("project[presentation]", form.presentation.trim());
      }
      if (form.packagingType.trim()) {
        payload.append("project[packagingType]", form.packagingType.trim());
      }
      if (form.hasBrandDesign !== "") {
        payload.append("project[hasBrandDesign]", form.hasBrandDesign);
      }
      if (form.launchDate) {
        payload.append("project[launchDate]", form.launchDate);
      }
      payload.append("project[description]", form.description.trim());
      payload.append("consent[dataProcessing]", String(form.dataProcessing));
      payload.append("consent[privacyPolicy]", String(form.privacyPolicy));

      files.forEach((file) => {
        payload.append("attachments", file);
      });

      const response = await createQuoteRequest(payload);
      setSubmitted(true);
      showSuccess(response.message || "¡Solicitud enviada!");
    } catch (error) {
      const status = error?.response?.status;
      const message = getErrorMessage(error, "No fue posible enviar la solicitud");

      if (status === 429) {
        showWarning(message);
        return;
      }

      const fields = getErrorFields(error);
      if (fields) {
        // Map nested keys like contact.email → email when possible
        const normalized = { ...fields };
        Object.entries(fields).forEach(([key, value]) => {
          const leaf = key.includes(".") ? key.split(".").pop() : key;
          if (leaf && !normalized[leaf]) {
            normalized[leaf] = value;
          }
        });
        setErrors((current) => ({ ...current, ...normalized }));
        focusFirstError(normalized);
        return;
      }

      if (status === 400) {
        const mapped = mapServerErrors(message);
        if (Object.keys(mapped).length > 0) {
          setErrors(mapped);
          focusFirstError(mapped);
          return;
        }
      }

      showError(message);
    } finally {
      setSubmitting(false);
    }
  }

  function handleKeyDown(event) {
    if (event.key === "Enter" && event.target.tagName !== "TEXTAREA") {
      event.preventDefault();
      handleSubmit();
    }
  }

  function resetForm() {
    setForm(INITIAL_FORM);
    setFiles([]);
    setErrors({});
    setSubmitted(false);
  }

  if (submitted) {
    return (
      <div className="quote-form__success" role="status">
        <div className="quote-form__success-icon" aria-hidden="true">
          ✓
        </div>
        <h3>¡Solicitud enviada!</h3>
        <p>Te contactaremos pronto</p>
        <Button type="button" variant="primary" size="lg" onClick={resetForm}>
          Enviar otra solicitud
        </Button>
      </div>
    );
  }

  return (
    <div className="quote-form" onKeyDown={handleKeyDown}>
      <Card className="quote-form__card">
        <h3>Datos de contacto</h3>
        <div className="quote-form__grid">
          <Input
            label="Nombre *"
            name="name"
            value={form.name}
            onChange={(event) => updateField("name", event.target.value)}
            error={errors.name}
            ref={setFieldRef("name")}
          />
          <Input
            label="Empresa / marca *"
            name="company"
            value={form.company}
            onChange={(event) => updateField("company", event.target.value)}
            error={errors.company}
            ref={setFieldRef("company")}
          />
          <Input
            label="Correo electrónico *"
            name="email"
            type="email"
            value={form.email}
            onChange={(event) => updateField("email", event.target.value)}
            error={errors.email}
            ref={setFieldRef("email")}
          />
          <Input
            label="Teléfono *"
            name="phone"
            type="tel"
            value={form.phone}
            onChange={(event) => updateField("phone", event.target.value)}
            error={errors.phone}
            ref={setFieldRef("phone")}
          />
          <Input
            label="Ciudad"
            name="city"
            value={form.city}
            onChange={(event) => updateField("city", event.target.value)}
            error={errors.city}
            ref={setFieldRef("city")}
          />
          <Input
            label="País"
            name="country"
            value={form.country}
            onChange={(event) => updateField("country", event.target.value)}
            error={errors.country}
            ref={setFieldRef("country")}
          />
        </div>
      </Card>

      <Card className="quote-form__card">
        <h3>Datos del proyecto</h3>
        <div className="quote-form__grid">
          <Select
            label="Categoría *"
            name="category"
            value={form.category}
            onChange={(event) => updateField("category", event.target.value)}
            error={errors.category}
            ref={setFieldRef("category")}
          >
            <option value="">Selecciona una categoría</option>
            {categories.map((category) => (
              <option key={category._id} value={category._id}>
                {category.name}
              </option>
            ))}
          </Select>

          <Select
            label="Producto de interés"
            name="product"
            value={form.product}
            onChange={(event) => updateField("product", event.target.value)}
            error={errors.product}
            disabled={!form.category}
            ref={setFieldRef("product")}
          >
            <option value="">Sin producto específico</option>
            {products.map((product) => (
              <option key={product._id} value={product._id}>
                {product.name}
              </option>
            ))}
          </Select>

          <fieldset className="quote-form__fieldset" ref={setFieldRef("formulaSource")}>
            <legend>Origen de la fórmula *</legend>
            <label className="quote-form__radio">
              <input
                type="radio"
                name="formulaSource"
                value="propia"
                checked={form.formulaSource === "propia"}
                onChange={(event) => updateField("formulaSource", event.target.value)}
              />
              <span>Tengo fórmula propia</span>
            </label>
            <label className="quote-form__radio">
              <input
                type="radio"
                name="formulaSource"
                value="estandar_naisad"
                checked={form.formulaSource === "estandar_naisad"}
                onChange={(event) => updateField("formulaSource", event.target.value)}
              />
              <span>Usar fórmula estándar de Naisad</span>
            </label>
            {errors.formulaSource ? (
              <span className="ui-field__error">{errors.formulaSource}</span>
            ) : null}
          </fieldset>

          <Input
            label="Cantidad estimada"
            name="estimatedQty"
            value={form.estimatedQty}
            onChange={(event) => updateField("estimatedQty", event.target.value)}
            error={errors.estimatedQty}
            ref={setFieldRef("estimatedQty")}
          />
          <Input
            label="Presentación deseada"
            name="presentation"
            value={form.presentation}
            onChange={(event) => updateField("presentation", event.target.value)}
            error={errors.presentation}
            ref={setFieldRef("presentation")}
          />
          <Input
            label="Tipo de envase"
            name="packagingType"
            value={form.packagingType}
            onChange={(event) => updateField("packagingType", event.target.value)}
            error={errors.packagingType}
            ref={setFieldRef("packagingType")}
          />

          <Select
            label="¿Cuenta con diseño de marca?"
            name="hasBrandDesign"
            value={form.hasBrandDesign}
            onChange={(event) => updateField("hasBrandDesign", event.target.value)}
            error={errors.hasBrandDesign}
            ref={setFieldRef("hasBrandDesign")}
          >
            <option value="">Selecciona una opción</option>
            <option value="true">Sí</option>
            <option value="false">No</option>
          </Select>

          <Input
            label="Fecha estimada de lanzamiento"
            name="launchDate"
            type="date"
            min={todayIsoDate()}
            value={form.launchDate}
            onChange={(event) => updateField("launchDate", event.target.value)}
            error={errors.launchDate}
            ref={setFieldRef("launchDate")}
          />
        </div>

        <div className="quote-form__description">
          <Textarea
            label="Descripción del proyecto *"
            name="description"
            value={form.description}
            maxLength={2000}
            onChange={(event) => updateField("description", event.target.value)}
            error={errors.description}
            ref={setFieldRef("description")}
          />
          <p className="quote-form__counter">{form.description.length}/2000</p>
        </div>

        <div className="quote-form__files">
          <span className="ui-field__label">Adjuntos (opcional)</span>
          <div
            className={`quote-form__dropzone ${dragActive ? "is-active" : ""}`}
            onDragEnter={(event) => {
              event.preventDefault();
              setDragActive(true);
            }}
            onDragOver={(event) => event.preventDefault()}
            onDragLeave={(event) => {
              event.preventDefault();
              setDragActive(false);
            }}
            onDrop={(event) => {
              event.preventDefault();
              setDragActive(false);
              addFiles(event.dataTransfer.files);
            }}
          >
            <p>Arrastra archivos aquí o selecciónalos</p>
            <p className="quote-form__dropzone-hint">
              Máximo 3 archivos · 5 MB · PDF, JPG, PNG o WEBP
            </p>
            <input
              ref={setFieldRef("attachments")}
              type="file"
              multiple
              accept=".pdf,.jpg,.jpeg,.png,.webp,application/pdf,image/jpeg,image/png,image/webp"
              onChange={(event) => {
                addFiles(event.target.files);
                event.target.value = "";
              }}
            />
          </div>
          {errors.attachments ? (
            <span className="ui-field__error">{errors.attachments}</span>
          ) : null}
          {files.length > 0 ? (
            <ul className="quote-form__file-list">
              {files.map((file, index) => (
                <li key={`${file.name}-${index}`}>
                  <span>
                    {file.name} ({Math.ceil(file.size / 1024)} KB)
                  </span>
                  <button type="button" onClick={() => removeFile(index)}>
                    Quitar
                  </button>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      </Card>

      <div className="quote-form__consents">
        <label className="quote-form__check" ref={setFieldRef("dataProcessing")}>
          <input
            type="checkbox"
            checked={form.dataProcessing}
            onChange={(event) => updateField("dataProcessing", event.target.checked)}
          />
          <span>
            Acepto el tratamiento de datos personales según la{" "}
            <Link to="/politica-de-privacidad" target="_blank">
              política de privacidad
            </Link>
            .
          </span>
        </label>
        {errors.dataProcessing ? (
          <span className="ui-field__error">{errors.dataProcessing}</span>
        ) : null}

        <label className="quote-form__check" ref={setFieldRef("privacyPolicy")}>
          <input
            type="checkbox"
            checked={form.privacyPolicy}
            onChange={(event) => updateField("privacyPolicy", event.target.checked)}
          />
          <span>
            He leído y acepto la{" "}
            <Link to="/politica-de-privacidad" target="_blank">
              política de privacidad
            </Link>
            .
          </span>
        </label>
        {errors.privacyPolicy ? (
          <span className="ui-field__error">{errors.privacyPolicy}</span>
        ) : null}
      </div>

      <Button
        type="button"
        variant="primary"
        size="lg"
        className="quote-form__submit"
        loading={submitting}
        onClick={handleSubmit}
      >
        Enviar solicitud
      </Button>
    </div>
  );
}

export default QuoteForm;
