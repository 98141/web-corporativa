import Card from "../../common/Card/Card";
import Input from "../../common/Input/Input";
import MultiProductSelector from "../MultiProductSelector";

function ProductsStep({
  form,
  errors,
  updateField,
  setFieldRef,
  categories,
  selectedItems,
  productsByCategory,
  loadingCategories,
  expandedCategories,
  onToggleCategory,
  onToggleProduct,
  onToggleExpanded,
  onToggleAllCategories,
  presentations,
  onTogglePresentation,
}) {
  return (
    <Card className="quote-form__card">
      <h3>Productos e interés</h3>
      <div className="quote-form__grid">
        <MultiProductSelector
          categories={categories}
          selectedItems={selectedItems}
          productsByCategory={productsByCategory}
          loadingCategories={loadingCategories}
          expandedCategories={expandedCategories}
          error={errors.items}
          fieldRef={setFieldRef("items")}
          onToggleCategory={onToggleCategory}
          onToggleProduct={onToggleProduct}
          onToggleExpanded={onToggleExpanded}
          onToggleAll={onToggleAllCategories}
        />

        <fieldset
          className="quote-form__fieldset quote-form__formula"
          ref={setFieldRef("formulaSource")}
        >
          <legend>Origen de la fórmula *</legend>
          <div className="quote-form__formula-options">
            <label
              className={`quote-form__formula-card ${
                form.formulaSource === "propia" ? "is-selected" : ""
              }`}
            >
              <input
                type="radio"
                name="formulaSource"
                value="propia"
                checked={form.formulaSource === "propia"}
                onChange={(event) => updateField("formulaSource", event.target.value)}
              />
              <span>Tengo fórmula propia</span>
            </label>
            <label
              className={`quote-form__formula-card ${
                form.formulaSource === "estandar_naisad" ? "is-selected" : ""
              }`}
            >
              <input
                type="radio"
                name="formulaSource"
                value="estandar_naisad"
                checked={form.formulaSource === "estandar_naisad"}
                onChange={(event) => updateField("formulaSource", event.target.value)}
              />
              <span>Usar fórmula estándar de Naisad</span>
            </label>
          </div>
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

        <fieldset
          className="quote-form__fieldset quote-form__presentations"
          ref={setFieldRef("presentations")}
        >
          <legend>Presentaciones deseadas</legend>
          <div className="quote-form__presentation-chips">
            {presentations.map((presentation) => (
              <label key={presentation.value} className="quote-form__presentation-chip">
                <input
                  type="checkbox"
                  checked={form.presentations.includes(presentation.value)}
                  onChange={(event) =>
                    onTogglePresentation(presentation.value, event.target.checked)
                  }
                />
                <span>{presentation.label}</span>
              </label>
            ))}
          </div>
          {form.presentations.includes("otra") ? (
            <Input
              label="¿Cuál otra presentación? *"
              name="presentationOther"
              value={form.presentationOther}
              maxLength={100}
              onChange={(event) => updateField("presentationOther", event.target.value)}
            />
          ) : null}
          {errors.presentations ? (
            <span className="ui-field__error">{errors.presentations}</span>
          ) : null}
        </fieldset>
      </div>
    </Card>
  );
}

export default ProductsStep;
