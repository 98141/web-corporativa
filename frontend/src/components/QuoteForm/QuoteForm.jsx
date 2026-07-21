import { useCallback, useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import Button from "../common/Button/Button";
import ConfirmModal from "../ui/ConfirmModal/ConfirmModal";
import QuoteFormStepper from "./QuoteFormStepper";
import StepNavigation from "./StepNavigation";
import ContactStep from "./steps/ContactStep";
import ProductsStep from "./steps/ProductsStep";
import ProjectDetailsStep from "./steps/ProjectDetailsStep";
import ReviewStep from "./steps/ReviewStep";
import { useToast } from "../../context/ToastContext";
import { getErrorMessage } from "../../services/api";
import {
  createQuoteRequest,
  getPresentationsRequest,
  listCategoriesRequest,
  listProductsRequest,
} from "../../services/quotes.service";
import { getPublicProductBySlugRequest } from "../../services/catalog.public.service";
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
const MAX_ITEMS = 10;
const MAX_PRODUCTS = 30;

const INITIAL_FORM = {
  name: "",
  company: "",
  email: "",
  phone: "",
  city: "",
  country: "Colombia",
  formulaSource: "",
  estimatedQty: "",
  presentations: [],
  presentationOther: "",
  packagingType: "",
  hasBrandDesign: "",
  launchDate: "",
  description: "",
  dataProcessing: false,
  privacyPolicy: false,
};

const STEPS = [
  { key: "contacto", label: "Contacto" },
  { key: "productos", label: "Productos" },
  { key: "proyecto", label: "Proyecto" },
  { key: "revision", label: "Revisión" },
];

const STEP_FIELDS = [
  ["name", "company", "email", "phone", "city", "country"],
  ["items", "formulaSource", "estimatedQty", "presentations"],
  ["packagingType", "hasBrandDesign", "launchDate", "description", "attachments"],
  ["dataProcessing", "privacyPolicy"],
];

const FIELD_ORDER = STEP_FIELDS.flat();

const FIELD_TO_STEP = STEP_FIELDS.reduce((map, fields, stepIndex) => {
  fields.forEach((field) => {
    map[field] = stepIndex;
  });
  return map;
}, {});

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

function validateContact(form) {
  const errors = {};
  if (!form.name.trim()) errors.name = "El nombre es obligatorio";
  if (!form.company.trim()) errors.company = "La empresa es obligatoria";
  if (!EMAIL_REGEX.test(form.email.trim())) errors.email = "El correo no es válido";
  if (!form.phone.trim()) errors.phone = "El teléfono es obligatorio";
  return errors;
}

function validateProducts(form, selectedItems) {
  const errors = {};
  if (!Object.keys(selectedItems).length) {
    errors.items = "Selecciona al menos una categoría";
  }
  if (form.presentations.includes("otra") && !form.presentationOther.trim()) {
    errors.presentations = "Indica cuál es la otra presentación deseada";
  }
  if (!form.formulaSource) {
    errors.formulaSource = "Selecciona el origen de la fórmula";
  }
  return errors;
}

function validateProject(form, files) {
  const errors = {};
  if (!form.description.trim()) {
    errors.description = "La descripción es obligatoria";
  } else if (form.description.trim().length > 2000) {
    errors.description = "La descripción no puede superar 2000 caracteres";
  }
  if (form.launchDate && form.launchDate < todayIsoDate()) {
    errors.launchDate = "La fecha de lanzamiento no puede ser pasada";
  }
  if (files.length > MAX_FILES) {
    errors.attachments = "Puedes adjuntar máximo 3 archivos";
  }
  return errors;
}

function validateConsents(form) {
  const errors = {};
  if (!form.dataProcessing || !form.privacyPolicy) {
    errors.dataProcessing = "Debes aceptar la política de tratamiento de datos";
    errors.privacyPolicy = "Debes aceptar la política de tratamiento de datos";
  }
  return errors;
}

const STEP_VALIDATORS = [
  (form) => validateContact(form),
  (form, selectedItems) => validateProducts(form, selectedItems),
  (form, _selectedItems, files) => validateProject(form, files),
  (form) => validateConsents(form),
];

function validateAll(form, selectedItems, files) {
  return {
    ...validateContact(form),
    ...validateProducts(form, selectedItems),
    ...validateProject(form, files),
    ...validateConsents(form),
  };
}

function mapServerErrors(message = "") {
  const errors = {};
  const lower = message.toLowerCase();

  if (lower.includes("correo")) errors.email = message;
  else if (
    lower.includes("categoría") ||
    lower.includes("categoria") ||
    lower.includes("producto")
  )
    errors.items = message;
  else if (lower.includes("presentación") || lower.includes("presentacion"))
    errors.presentations = message;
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
  const [selectedItems, setSelectedItems] = useState({});
  const [productsByCategory, setProductsByCategory] = useState({});
  const [loadingCategories, setLoadingCategories] = useState([]);
  const [expandedCategories, setExpandedCategories] = useState([]);
  const [presentations, setPresentations] = useState([]);
  const [pendingRemoval, setPendingRemoval] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [maxStepReached, setMaxStepReached] = useState(0);
  const [focusRequest, setFocusRequest] = useState(null);
  const fieldRefs = useRef({});
  const loadedCategoriesRef = useRef(new Set());
  const hasMountedStepRef = useRef(false);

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

  const loadCategoryProducts = useCallback(
    async (category) => {
      if (!category?.slug || loadedCategoriesRef.current.has(category._id)) {
        return;
      }

      loadedCategoriesRef.current.add(category._id);
      setLoadingCategories((current) => [...current, category._id]);
      try {
        const response = await listProductsRequest(category.slug, {
          skipLoading: true,
        });
        setProductsByCategory((current) => ({
          ...current,
          [category._id]: response.data || [],
        }));
      } catch (error) {
        loadedCategoriesRef.current.delete(category._id);
        showError(
          getErrorMessage(
            error,
            `No fue posible cargar los productos de ${category.name}`
          )
        );
      } finally {
        setLoadingCategories((current) =>
          current.filter((id) => id !== category._id)
        );
      }
    },
    [showError]
  );

  useEffect(() => {
    let cancelled = false;

    getPresentationsRequest()
      .then((response) => {
        if (!cancelled) setPresentations(response.data || []);
      })
      .catch((error) => {
        if (!cancelled) {
          showError(
            getErrorMessage(
              error,
              "No fue posible cargar las presentaciones disponibles"
            )
          );
        }
      });

    return () => {
      cancelled = true;
    };
  }, [showError]);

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
        const response = await getPublicProductBySlugRequest(productSlug, {
          skipLoading: true,
        });
        const product = response.data;
        const category = categories.find(
          (item) => item._id === product?.category?._id
        );

        if (product && category && !cancelled) {
          await loadCategoryProducts(category);
          setSelectedItems((current) => ({
            ...current,
            [category._id]: Array.from(
              new Set([...(current[category._id] || []), product._id])
            ),
          }));
          setExpandedCategories((current) =>
            current.includes(category._id)
              ? current
              : [...current, category._id]
          );

          const section = document.getElementById("cotizacion");
          if (section) {
            section.scrollIntoView({ behavior: "smooth", block: "start" });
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
  }, [categories, loadCategoryProducts, searchParams]);

  useEffect(() => {
    if (!hasMountedStepRef.current) {
      hasMountedStepRef.current = true;
      return;
    }
    const section = document.getElementById("cotizacion");
    if (!section) return;
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    section.scrollIntoView({
      behavior: reduceMotion ? "auto" : "smooth",
      block: "start",
    });
  }, [currentStep]);

  useEffect(() => {
    if (!focusRequest || focusRequest.step !== currentStep) {
      return undefined;
    }

    const frame = requestAnimationFrame(() => {
      const node = fieldRefs.current[focusRequest.field];
      if (node) {
        if (
          typeof node.focus === "function" &&
          node.tagName !== "FIELDSET" &&
          node.tagName !== "LABEL" &&
          node.tagName !== "DIV"
        ) {
          node.focus();
        } else {
          node.querySelector?.("input, select, textarea, button")?.focus();
        }
      }
      setFocusRequest(null);
    });

    return () => cancelAnimationFrame(frame);
  }, [focusRequest, currentStep]);

  function setFieldRef(name) {
    return (node) => {
      fieldRefs.current[name] = node;
    };
  }

  function updateField(name, value) {
    setForm((current) => ({ ...current, [name]: value }));
    setErrors((current) => {
      if (!current[name]) return current;
      const next = { ...current };
      delete next[name];
      return next;
    });
  }

  function clearItemsError() {
    setErrors((current) => {
      if (!current.items) return current;
      const next = { ...current };
      delete next.items;
      return next;
    });
  }

  function removeCategory(categoryId) {
    setSelectedItems((current) => {
      const next = { ...current };
      delete next[categoryId];
      return next;
    });
  }

  function toggleCategory(category, checked) {
    if (checked) {
      if (
        !Object.hasOwn(selectedItems, category._id) &&
        Object.keys(selectedItems).length >= MAX_ITEMS
      ) {
        showWarning("Puedes seleccionar máximo 10 categorías");
        return;
      }
      setSelectedItems((current) => ({
        ...current,
        [category._id]: current[category._id] || [],
      }));
      setExpandedCategories((current) =>
        current.includes(category._id)
          ? current
          : [...current, category._id]
      );
      loadCategoryProducts(category);
      clearItemsError();
      return;
    }

    if ((selectedItems[category._id] || []).length > 1) {
      setPendingRemoval({ type: "category", category });
      return;
    }
    removeCategory(category._id);
  }

  function toggleProduct(category, product, checked) {
    const totalSelected = Object.values(selectedItems).reduce(
      (total, ids) => total + ids.length,
      0
    );
    if (checked && totalSelected >= MAX_PRODUCTS) {
      showWarning("Puedes seleccionar máximo 30 productos en total");
      return;
    }

    setSelectedItems((current) => {
      const productIds = current[category._id] || [];
      return {
        ...current,
        [category._id]: checked
          ? Array.from(new Set([...productIds, product._id]))
          : productIds.filter((id) => id !== product._id),
      };
    });
    clearItemsError();
  }

  function toggleExpanded(category) {
    const expanded = expandedCategories.includes(category._id);
    setExpandedCategories((current) =>
      expanded
        ? current.filter((id) => id !== category._id)
        : [...current, category._id]
    );
    if (!expanded) {
      loadCategoryProducts(category);
    }
  }

  function toggleAllCategories(checked) {
    if (checked) {
      if (categories.length > MAX_ITEMS) {
        showWarning(
          "Hay más de 10 categorías disponibles. Selecciona manualmente hasta 10."
        );
        return;
      }
      setSelectedItems(
        Object.fromEntries(categories.map((category) => [category._id, []]))
      );
      clearItemsError();
      return;
    }

    const productCount = Object.values(selectedItems).reduce(
      (total, ids) => total + ids.length,
      0
    );
    if (productCount) {
      setPendingRemoval({ type: "all" });
    } else {
      setSelectedItems({});
    }
  }

  function confirmSelectionRemoval() {
    if (pendingRemoval?.type === "category") {
      removeCategory(pendingRemoval.category._id);
    } else if (pendingRemoval?.type === "all") {
      setSelectedItems({});
    }
    setPendingRemoval(null);
  }

  function togglePresentation(value, checked) {
    setForm((current) => ({
      ...current,
      presentations: checked
        ? Array.from(new Set([...current.presentations, value]))
        : current.presentations.filter((item) => item !== value),
      ...(!checked && value === "otra" ? { presentationOther: "" } : {}),
    }));
    setErrors((current) => {
      if (!current.presentations) return current;
      const next = { ...current };
      delete next.presentations;
      return next;
    });
  }

  function routeToFirstError(fieldErrors) {
    const firstKey = FIELD_ORDER.find((key) => fieldErrors[key]);
    if (!firstKey) return;
    const step = FIELD_TO_STEP[firstKey] ?? 0;
    setMaxStepReached((current) => Math.max(current, step));
    setCurrentStep(step);
    setFocusRequest({ step, field: firstKey });
  }

  function goToStep(index) {
    if (index > maxStepReached) return;
    setCurrentStep(index);
  }

  function handleBack() {
    setCurrentStep((current) => Math.max(current - 1, 0));
  }

  function handleNext() {
    const stepErrors = STEP_VALIDATORS[currentStep](form, selectedItems, files);
    if (Object.keys(stepErrors).length > 0) {
      setErrors((current) => ({ ...current, ...stepErrors }));
      routeToFirstError(stepErrors);
      return;
    }

    setErrors((current) => {
      const next = { ...current };
      STEP_FIELDS[currentStep].forEach((field) => delete next[field]);
      return next;
    });
    setMaxStepReached((current) => Math.max(current, currentStep + 1));
    setCurrentStep((current) => Math.min(current + 1, STEPS.length - 1));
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
    const allErrors = validateAll(form, selectedItems, files);
    if (Object.keys(allErrors).length > 0) {
      setErrors((current) => ({ ...current, ...allErrors }));
      routeToFirstError(allErrors);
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
      Object.entries(selectedItems).forEach(
        ([categoryId, productIds], itemIndex) => {
          payload.append(
            `project[items][${itemIndex}][category]`,
            categoryId
          );
          productIds.forEach((productId, productIndex) => {
            payload.append(
              `project[items][${itemIndex}][products][${productIndex}]`,
              productId
            );
          });
        }
      );
      payload.append("project[formulaSource]", form.formulaSource);
      if (form.estimatedQty.trim()) {
        payload.append("project[estimatedQty]", form.estimatedQty.trim());
      }
      form.presentations.forEach((presentation, index) => {
        payload.append(`project[presentations][${index}]`, presentation);
      });
      if (
        form.presentations.includes("otra") &&
        form.presentationOther.trim()
      ) {
        payload.append(
          "project[presentationOther]",
          form.presentationOther.trim()
        );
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
          if (key.includes("items")) {
            normalized.items = normalized.items || value;
            return;
          }
          if (key.includes("presentations") || key.includes("presentationOther")) {
            normalized.presentations = normalized.presentations || value;
            return;
          }
          const leaf = key.includes(".") ? key.split(".").pop() : key;
          if (leaf && !normalized[leaf]) {
            normalized[leaf] = value;
          }
        });
        setErrors((current) => ({ ...current, ...normalized }));
        routeToFirstError(normalized);
        return;
      }

      if (status === 400) {
        const mapped = mapServerErrors(message);
        if (Object.keys(mapped).length > 0) {
          setErrors(mapped);
          routeToFirstError(mapped);
          return;
        }
      }

      showError(message);
    } finally {
      setSubmitting(false);
    }
  }

  function handleKeyDown(event) {
    if (
      event.key === "Enter" &&
      event.target.tagName !== "TEXTAREA" &&
      event.target.type !== "search" &&
      event.target.tagName !== "BUTTON"
    ) {
      event.preventDefault();
      if (currentStep === STEPS.length - 1) {
        handleSubmit();
      } else {
        handleNext();
      }
    }
  }

  function resetForm() {
    setForm(INITIAL_FORM);
    setSelectedItems({});
    setExpandedCategories([]);
    setFiles([]);
    setErrors({});
    setSubmitted(false);
    setCurrentStep(0);
    setMaxStepReached(0);
    setFocusRequest(null);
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

  const isLastStep = currentStep === STEPS.length - 1;

  return (
    <div className="quote-form" onKeyDown={handleKeyDown}>
      <QuoteFormStepper
        steps={STEPS}
        currentStep={currentStep}
        maxStepReached={maxStepReached}
        onStepClick={goToStep}
      />

      <div className="quote-form__step" key={currentStep}>
        {currentStep === 0 ? (
          <ContactStep
            form={form}
            errors={errors}
            updateField={updateField}
            setFieldRef={setFieldRef}
          />
        ) : null}

        {currentStep === 1 ? (
          <ProductsStep
            form={form}
            errors={errors}
            updateField={updateField}
            setFieldRef={setFieldRef}
            categories={categories}
            selectedItems={selectedItems}
            productsByCategory={productsByCategory}
            loadingCategories={loadingCategories}
            expandedCategories={expandedCategories}
            onToggleCategory={toggleCategory}
            onToggleProduct={toggleProduct}
            onToggleExpanded={toggleExpanded}
            onToggleAllCategories={toggleAllCategories}
            presentations={presentations}
            onTogglePresentation={togglePresentation}
          />
        ) : null}

        {currentStep === 2 ? (
          <ProjectDetailsStep
            form={form}
            errors={errors}
            updateField={updateField}
            setFieldRef={setFieldRef}
            todayIsoDate={todayIsoDate}
            files={files}
            onAddFiles={addFiles}
            onRemoveFile={removeFile}
          />
        ) : null}

        {currentStep === 3 ? (
          <ReviewStep
            form={form}
            errors={errors}
            updateField={updateField}
            setFieldRef={setFieldRef}
            categories={categories}
            selectedItems={selectedItems}
            productsByCategory={productsByCategory}
            presentations={presentations}
            files={files}
            onEditStep={goToStep}
            onSubmit={handleSubmit}
            submitting={submitting}
          />
        ) : null}
      </div>

      <StepNavigation
        showBack={currentStep > 0}
        onBack={handleBack}
        showNext={!isLastStep}
        onNext={handleNext}
      />

      <ConfirmModal
        open={Boolean(pendingRemoval)}
        title={
          pendingRemoval?.type === "all"
            ? "Quitar toda la selección"
            : "Quitar categoría"
        }
        message={
          pendingRemoval?.type === "all"
            ? "También se quitarán todos los productos seleccionados. ¿Deseas continuar?"
            : `También se quitarán los productos seleccionados de ${
                pendingRemoval?.category?.name || "esta categoría"
              }. ¿Deseas continuar?`
        }
        confirmText="Sí, quitar"
        variant="danger"
        onCancel={() => setPendingRemoval(null)}
        onConfirm={confirmSelectionRemoval}
      />
    </div>
  );
}

export default QuoteForm;
