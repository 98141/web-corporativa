import { useEffect, useMemo, useRef, useState } from "react";
import { useBlocker, useNavigate, useParams } from "react-router-dom";
import Button from "../../components/common/Button/Button";
import Card from "../../components/common/Card/Card";
import Input from "../../components/common/Input/Input";
import Select from "../../components/common/Select/Select";
import Textarea from "../../components/common/Textarea/Textarea";
import ImageUploader from "../../components/admin/ImageUploader/ImageUploader";
import { useToast } from "../../context/ToastContext";
import { listCategoriesAllRequest } from "../../services/categories.service";
import {
  createProductRequest,
  listProductsAllRequest,
  updateProductRequest,
} from "../../services/products.service";
import { getErrorFields } from "../../utils/formErrors";
import { slugify } from "../../utils/slugify";
import "./catalogAdmin.css";
import "./ProductFormPage.css";

const PRESET_TAGS = ["vegano", "biodegradable", "marca privada"];

const EMPTY_FORM = {
  name: "",
  slug: "",
  category: "",
  shortDesc: "",
  fullDesc: "",
  images: [],
  benefits: [""],
  applications: [""],
  presentations: [""],
  customizationOptions: [""],
  tags: [],
  seoTitle: "",
  seoDescription: "",
  featured: false,
  published: false,
};

function cleanList(values) {
  return (values || []).map((item) => String(item).trim()).filter(Boolean);
}

function DynamicListField({ label, values, onChange, placeholder = "" }) {
  function updateAt(index, value) {
    const next = [...values];
    next[index] = value;
    onChange(next);
  }

  function removeAt(index) {
    const next = values.filter((_, i) => i !== index);
    onChange(next.length ? next : [""]);
  }

  return (
    <div className="product-form__list-field">
      <span className="ui-field__label">{label}</span>
      {values.map((value, index) => (
        <div key={`${label}-${index}`} className="product-form__list-row">
          <Input
            label={`${label} ${index + 1}`}
            name={`${label}-${index}`}
            value={value}
            placeholder={placeholder}
            onChange={(event) => updateAt(index, event.target.value)}
          />
          <Button
            type="button"
            size="sm"
            variant="ghost"
            onClick={() => removeAt(index)}
            disabled={values.length === 1 && !value}
          >
            Quitar
          </Button>
        </div>
      ))}
      <Button
        type="button"
        size="sm"
        variant="secondary"
        onClick={() => onChange([...values, ""])}
      >
        Agregar
      </Button>
    </div>
  );
}

function snapshotForm(form) {
  return JSON.stringify({
    ...form,
    benefits: cleanList(form.benefits),
    applications: cleanList(form.applications),
    presentations: cleanList(form.presentations),
    customizationOptions: cleanList(form.customizationOptions),
    tags: [...(form.tags || [])].sort(),
  });
}

function ProductFormPage() {
  const { id } = useParams();
  const isNew = !id;
  const navigate = useNavigate();
  const { showSuccess } = useToast();

  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(!isNew);
  const [savingDraft, setSavingDraft] = useState(false);
  const [savingPublish, setSavingPublish] = useState(false);
  const [slugLocked, setSlugLocked] = useState(false);
  const [slugManual, setSlugManual] = useState(false);
  const [customTag, setCustomTag] = useState("");
  const [leaveOpen, setLeaveOpen] = useState(false);
  const [productId, setProductId] = useState(id || null);

  const baselineRef = useRef(snapshotForm(EMPTY_FORM));
  const allowLeaveRef = useRef(false);

  const isDirty = useMemo(
    () => snapshotForm(form) !== baselineRef.current,
    [form]
  );

  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      isDirty &&
      !allowLeaveRef.current &&
      currentLocation.pathname !== nextLocation.pathname
  );

  useEffect(() => {
    if (blocker.state === "blocked") {
      setLeaveOpen(true);
    }
  }, [blocker.state]);

  useEffect(() => {
    function onBeforeUnload(event) {
      if (!isDirty || allowLeaveRef.current) {
        return;
      }
      event.preventDefault();
      event.returnValue = "";
    }

    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [isDirty]);

  useEffect(() => {
    async function bootstrap() {
      try {
        const categoriesResponse = await listCategoriesAllRequest();
        setCategories(categoriesResponse.data || []);

        if (!id) {
          baselineRef.current = snapshotForm(EMPTY_FORM);
          setLoading(false);
          return;
        }

        const productsResponse = await listProductsAllRequest();
        const product = (productsResponse.data || []).find(
          (item) => item._id === id
        );

        if (!product) {
          navigate("/admin/productos", { replace: true });
          return;
        }

        const nextForm = {
          name: product.name || "",
          slug: product.slug || "",
          category: String(product.category?._id || product.category || ""),
          shortDesc: product.shortDesc || "",
          fullDesc: product.fullDesc || "",
          images: Array.isArray(product.images) ? product.images : [],
          benefits: product.benefits?.length ? product.benefits : [""],
          applications: product.applications?.length
            ? product.applications
            : [""],
          presentations: product.presentations?.length
            ? product.presentations
            : [""],
          customizationOptions: product.customizationOptions?.length
            ? product.customizationOptions
            : [""],
          tags: Array.isArray(product.tags) ? product.tags : [],
          seoTitle: product.seo?.title || "",
          seoDescription: product.seo?.description || "",
          featured: Boolean(product.featured),
          published: Boolean(product.published),
        };

        setForm(nextForm);
        setProductId(product._id);
        setSlugLocked(Boolean(product.published));
        setSlugManual(true);
        baselineRef.current = snapshotForm(nextForm);
      } catch {
        navigate("/admin/productos", { replace: true });
      } finally {
        setLoading(false);
      }
    }

    bootstrap();
  }, [id, navigate]);

  function updateField(key, value) {
    setForm((current) => {
      const next = { ...current, [key]: value };

      if (key === "name" && !slugLocked && !slugManual) {
        next.slug = slugify(value);
      }

      return next;
    });
  }

  function togglePresetTag(tag) {
    setForm((current) => {
      const exists = current.tags.includes(tag);
      return {
        ...current,
        tags: exists
          ? current.tags.filter((item) => item !== tag)
          : [...current.tags, tag],
      };
    });
  }

  function addCustomTag() {
    const tag = customTag.trim().toLowerCase();
    if (!tag) {
      return;
    }

    setForm((current) =>
      current.tags.includes(tag)
        ? current
        : { ...current, tags: [...current.tags, tag] }
    );
    setCustomTag("");
  }

  function removeTag(tag) {
    setForm((current) => ({
      ...current,
      tags: current.tags.filter((item) => item !== tag),
    }));
  }

  function validate() {
    const next = {};
    if (!form.name.trim()) {
      next.name = "El nombre es obligatorio";
    }
    if (!form.category) {
      next.category = "La categoría es obligatoria";
    }
    if (form.shortDesc.length > 200) {
      next.shortDesc = "Máximo 200 caracteres";
    }
    if (!slugLocked && !form.slug.trim()) {
      next.slug = "El slug es obligatorio";
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  function buildPayload(published) {
    const payload = {
      name: form.name.trim(),
      category: form.category,
      shortDesc: form.shortDesc.trim().slice(0, 200),
      fullDesc: form.fullDesc.trim(),
      images: form.images,
      benefits: cleanList(form.benefits),
      applications: cleanList(form.applications),
      presentations: cleanList(form.presentations),
      customizationOptions: cleanList(form.customizationOptions),
      tags: form.tags,
      featured: Boolean(form.featured),
      published: Boolean(published),
      seo: {
        title: form.seoTitle.trim(),
        description: form.seoDescription.trim().slice(0, 160),
      },
    };

    if (!slugLocked) {
      payload.slug = slugify(form.slug || form.name);
    }

    return payload;
  }

  async function save({ publish }) {
    if (!validate()) {
      return;
    }

    if (publish) {
      setSavingPublish(true);
    } else {
      setSavingDraft(true);
    }

    try {
      const payload = buildPayload(publish);
      const response = productId
        ? await updateProductRequest(productId, payload)
        : await createProductRequest(payload);

      const saved = response.data;
      showSuccess("Guardado correctamente");

      const nextForm = {
        ...form,
        name: saved.name || form.name,
        slug: saved.slug || form.slug,
        category: String(saved.category?._id || saved.category || form.category),
        shortDesc: saved.shortDesc || "",
        fullDesc: saved.fullDesc || "",
        images: saved.images || [],
        benefits: saved.benefits?.length ? saved.benefits : [""],
        applications: saved.applications?.length ? saved.applications : [""],
        presentations: saved.presentations?.length ? saved.presentations : [""],
        customizationOptions: saved.customizationOptions?.length
          ? saved.customizationOptions
          : [""],
        tags: saved.tags || [],
        seoTitle: saved.seo?.title || "",
        seoDescription: saved.seo?.description || "",
        featured: Boolean(saved.featured),
        published: Boolean(saved.published),
      };

      setForm(nextForm);
      baselineRef.current = snapshotForm(nextForm);
      setProductId(saved._id);

      if (publish) {
        setSlugLocked(true);
        allowLeaveRef.current = true;
        navigate("/admin/productos");
        return;
      }

      // Borrador: permanecer en el editor (si era nuevo → /:id/editar)
      if (!id || id !== saved._id) {
        allowLeaveRef.current = true;
        navigate(`/admin/productos/${saved._id}/editar`, { replace: true });
        queueMicrotask(() => {
          allowLeaveRef.current = false;
        });
      }
    } catch (error) {
      const fields = getErrorFields(error);
      if (fields) {
        setErrors((current) => ({ ...current, ...fields }));
        const firstKey = ["name", "category", "slug", "shortDesc"].find(
          (key) => fields[key]
        );
        if (firstKey) {
          const node = document.querySelector(`[name="${firstKey}"]`);
          node?.focus?.();
        }
      }
    } finally {
      setSavingDraft(false);
      setSavingPublish(false);
    }
  }

  function requestLeave() {
    if (isDirty) {
      setLeaveOpen(true);
      return;
    }

    allowLeaveRef.current = true;
    navigate("/admin/productos");
  }

  function confirmLeave() {
    setLeaveOpen(false);
    allowLeaveRef.current = true;

    if (blocker.state === "blocked") {
      blocker.proceed();
      return;
    }

    navigate("/admin/productos");
  }

  function cancelLeave() {
    setLeaveOpen(false);
    if (blocker.state === "blocked") {
      blocker.reset();
    }
  }

  if (loading) {
    return (
      <section className="product-form">
        <p className="product-form__loading">Cargando producto...</p>
      </section>
    );
  }

  return (
    <section className="product-form">
      <header className="product-form__header">
        <div>
          <h2>{isNew && !productId ? "Nuevo producto" : "Editar producto"}</h2>
          <p>Completa la ficha. La primera imagen de la galería es la principal.</p>
        </div>
        <Button type="button" variant="ghost" onClick={requestLeave}>
          Volver al listado
        </Button>
      </header>

      <div className="product-form__sections">
        <Card className="product-form__card">
          <h3>Información básica</h3>
          <Input
            label="Nombre *"
            name="name"
            value={form.name}
            onChange={(event) => updateField("name", event.target.value)}
            error={errors.name}
            required
          />
          <div className="product-form__slug">
            <Input
              label="Slug"
              name="slug"
              value={form.slug}
              disabled={slugLocked}
              onChange={(event) => {
                setSlugManual(true);
                updateField("slug", slugify(event.target.value));
              }}
              error={errors.slug}
            />
            <span className="product-form__hint">
              {slugLocked
                ? "El slug ya no se puede editar porque el producto fue publicado."
                : "Se genera desde el nombre; puedes ajustarlo mientras sea borrador."}
            </span>
          </div>
          <Select
            label="Categoría *"
            name="category"
            value={form.category}
            onChange={(event) => updateField("category", event.target.value)}
            error={errors.category}
            required
          >
            <option value="">Selecciona una categoría</option>
            {categories.map((category) => (
              <option key={category._id} value={category._id}>
                {category.name}
                {!category.active ? " (inactiva)" : ""}
              </option>
            ))}
          </Select>
          <div>
            <Textarea
              label="Descripción corta"
              name="shortDesc"
              rows={3}
              maxLength={200}
              value={form.shortDesc}
              onChange={(event) =>
                updateField("shortDesc", event.target.value.slice(0, 200))
              }
              error={errors.shortDesc}
            />
            <span
              className={`product-form__counter ${
                form.shortDesc.length >= 180 ? "product-form__counter--warn" : ""
              }`}
            >
              {form.shortDesc.length}/200
            </span>
          </div>
          <Textarea
            label="Descripción completa"
            name="fullDesc"
            rows={8}
            value={form.fullDesc}
            onChange={(event) => updateField("fullDesc", event.target.value)}
          />
          <label className="product-form__check">
            <input
              type="checkbox"
              checked={form.featured}
              onChange={(event) => updateField("featured", event.target.checked)}
            />
            Producto destacado
          </label>
        </Card>

        <Card className="product-form__card">
          <h3>Galería</h3>
          <ImageUploader
            label="Imágenes del producto"
            multiple
            reorderable
            maxFiles={10}
            value={form.images}
            onChange={(images) => updateField("images", images)}
          />
        </Card>

        <Card className="product-form__card">
          <h3>Detalles</h3>
          <div className="product-form__details-grid">
            <DynamicListField
              label="Beneficios"
              values={form.benefits}
              onChange={(benefits) => updateField("benefits", benefits)}
            />
            <DynamicListField
              label="Aplicaciones"
              values={form.applications}
              onChange={(applications) => updateField("applications", applications)}
            />
            <DynamicListField
              label="Presentaciones"
              values={form.presentations}
              onChange={(presentations) => updateField("presentations", presentations)}
              placeholder="Ej. 500 ml"
            />
            <DynamicListField
              label="Opciones de personalización"
              values={form.customizationOptions}
              onChange={(customizationOptions) =>
                updateField("customizationOptions", customizationOptions)
              }
            />
          </div>
        </Card>

        <Card className="product-form__card">
          <h3>Etiquetas</h3>
          <div className="product-form__presets">
            {PRESET_TAGS.map((tag) => {
              const active = form.tags.includes(tag);
              return (
                <button
                  key={tag}
                  type="button"
                  className={`product-form__chip ${
                    active ? "product-form__chip--active" : ""
                  }`}
                  onClick={() => togglePresetTag(tag)}
                >
                  {tag}
                </button>
              );
            })}
          </div>
          <div className="product-form__custom-tag">
            <Input
              label="Etiqueta personalizada"
              name="customTag"
              value={customTag}
              onChange={(event) => setCustomTag(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  event.preventDefault();
                  addCustomTag();
                }
              }}
            />
            <Button type="button" size="sm" variant="secondary" onClick={addCustomTag}>
              Agregar
            </Button>
          </div>
          {form.tags.length ? (
            <div className="product-form__selected-tags">
              {form.tags.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  className="product-form__chip product-form__chip--selected"
                  onClick={() => removeTag(tag)}
                  title="Quitar etiqueta"
                >
                  {tag} ×
                </button>
              ))}
            </div>
          ) : null}
        </Card>

        <Card className="product-form__card">
          <h3>SEO</h3>
          <Input
            label="Título SEO"
            name="seoTitle"
            value={form.seoTitle}
            maxLength={70}
            onChange={(event) =>
              updateField("seoTitle", event.target.value.slice(0, 70))
            }
          />
          <span className="product-form__counter">{form.seoTitle.length}/70</span>
          <Textarea
            label="Descripción SEO"
            name="seoDescription"
            rows={3}
            maxLength={160}
            value={form.seoDescription}
            onChange={(event) =>
              updateField("seoDescription", event.target.value.slice(0, 160))
            }
          />
          <span
            className={`product-form__counter ${
              form.seoDescription.length >= 150
                ? "product-form__counter--warn"
                : ""
            }`}
          >
            {form.seoDescription.length}/160
          </span>
        </Card>
      </div>

      <div className="product-form__footer">
        <div className="product-form__status">
          Estado: <strong>{form.published ? "Publicado" : "Borrador"}</strong>
          {isDirty ? (
            <span className="product-form__dirty"> · Cambios sin guardar</span>
          ) : null}
        </div>
        <div className="product-form__footer-actions">
          <Button
            type="button"
            variant="ghost"
            onClick={requestLeave}
            disabled={savingDraft || savingPublish}
          >
            Cancelar
          </Button>
          <Button
            type="button"
            variant="secondary"
            loading={savingDraft}
            disabled={savingPublish}
            onClick={() => save({ publish: false })}
          >
            Guardar borrador
          </Button>
          <Button
            type="button"
            loading={savingPublish}
            disabled={savingDraft}
            onClick={() => save({ publish: true })}
          >
            Guardar y publicar
          </Button>
        </div>
      </div>

      {leaveOpen ? (
        <div
          className="catalog-admin__modal product-form__leave-modal"
          role="dialog"
          aria-modal="true"
        >
          <div className="catalog-admin__modal-panel">
            <h3>Cambios sin guardar</h3>
            <p>
              Tienes cambios sin guardar. Si sales ahora, se perderán. ¿Deseas
              continuar?
            </p>
            <div className="catalog-admin__modal-actions">
              <Button type="button" variant="ghost" onClick={cancelLeave}>
                Seguir editando
              </Button>
              <Button type="button" variant="danger" onClick={confirmLeave}>
                Salir sin guardar
              </Button>
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
}

export default ProductFormPage;
