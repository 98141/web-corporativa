import { Link } from "react-router-dom";
import Button from "../../common/Button/Button";
import Card from "../../common/Card/Card";

const FORMULA_LABELS = {
  propia: "Tengo fórmula propia",
  estandar_naisad: "Usar fórmula estándar de Naisad",
};

function formatLaunchDate(value) {
  if (!value) return "Sin definir";
  const [year, month, day] = value.split("-");
  return `${day}/${month}/${year}`;
}

function ReviewSection({ title, editStep, onEdit, children }) {
  return (
    <div className="quote-review__section">
      <div className="quote-review__section-head">
        <h4>{title}</h4>
        <button
          type="button"
          className="quote-review__edit"
          onClick={() => onEdit(editStep)}
        >
          Editar
        </button>
      </div>
      <div className="quote-review__section-body">{children}</div>
    </div>
  );
}

function ReviewStep({
  form,
  errors,
  updateField,
  setFieldRef,
  categories,
  selectedItems,
  productsByCategory,
  presentations,
  files,
  onEditStep,
  onSubmit,
  submitting,
}) {
  const selectedCategoryIds = Object.keys(selectedItems);
  const presentationLabels = new Map(presentations.map((item) => [item.value, item.label]));

  return (
    <Card className="quote-form__card quote-review">
      <h3>Revisa tu solicitud</h3>

      <ReviewSection title="Contacto" editStep={0} onEdit={onEditStep}>
        <p>
          <strong>{form.name}</strong> · {form.company}
        </p>
        <p>{form.email} · {form.phone}</p>
        {(form.city || form.country) ? (
          <p>{[form.city, form.country].filter(Boolean).join(", ")}</p>
        ) : null}
      </ReviewSection>

      <ReviewSection title="Categorías y productos" editStep={1} onEdit={onEditStep}>
        {selectedCategoryIds.length ? (
          <ul className="quote-review__list">
            {selectedCategoryIds.map((categoryId) => {
              const category = categories.find((item) => item._id === categoryId);
              if (!category) return null;
              const productMap = new Map(
                (productsByCategory[categoryId] || []).map((product) => [
                  product._id,
                  product.name,
                ])
              );
              const productNames = (selectedItems[categoryId] || [])
                .map((productId) => productMap.get(productId))
                .filter(Boolean);
              return (
                <li key={categoryId}>
                  <strong>{category.name}</strong>
                  {productNames.length ? `: ${productNames.join(", ")}` : " (categoría completa)"}
                </li>
              );
            })}
          </ul>
        ) : (
          <p>Sin categorías seleccionadas</p>
        )}
      </ReviewSection>

      <ReviewSection title="Fórmula" editStep={1} onEdit={onEditStep}>
        <p>{FORMULA_LABELS[form.formulaSource] || "Sin definir"}</p>
      </ReviewSection>

      <ReviewSection title="Cantidad y presentaciones" editStep={1} onEdit={onEditStep}>
        <p>Cantidad estimada: {form.estimatedQty || "Sin definir"}</p>
        <p>
          Presentaciones:{" "}
          {form.presentations.length
            ? form.presentations
                .map((value) =>
                  value === "otra" && form.presentationOther
                    ? `${presentationLabels.get(value) || "Otra"} (${form.presentationOther})`
                    : presentationLabels.get(value) || value
                )
                .join(", ")
            : "Sin definir"}
        </p>
      </ReviewSection>

      <ReviewSection title="Envase y diseño" editStep={2} onEdit={onEditStep}>
        <p>Tipo de envase: {form.packagingType || "Sin definir"}</p>
        <p>
          ¿Cuenta con diseño de marca?{" "}
          {form.hasBrandDesign === "true"
            ? "Sí"
            : form.hasBrandDesign === "false"
            ? "No"
            : "Sin definir"}
        </p>
      </ReviewSection>

      <ReviewSection title="Fecha estimada" editStep={2} onEdit={onEditStep}>
        <p>{formatLaunchDate(form.launchDate)}</p>
      </ReviewSection>

      <ReviewSection title="Descripción" editStep={2} onEdit={onEditStep}>
        <p className="quote-review__description">{form.description}</p>
      </ReviewSection>

      <ReviewSection title="Adjuntos" editStep={2} onEdit={onEditStep}>
        {files.length ? (
          <ul className="quote-review__list">
            {files.map((file, index) => (
              <li key={`${file.name}-${index}`}>
                {file.name} ({Math.ceil(file.size / 1024)} KB)
              </li>
            ))}
          </ul>
        ) : (
          <p>Sin adjuntos</p>
        )}
      </ReviewSection>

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
        disabled={submitting}
        onClick={onSubmit}
      >
        Enviar solicitud de cotización
      </Button>
    </Card>
  );
}

export default ReviewStep;
