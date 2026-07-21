import Card from "../../common/Card/Card";
import Input from "../../common/Input/Input";
import Select from "../../common/Select/Select";
import Textarea from "../../common/Textarea/Textarea";
import FileDropzone from "../FileDropzone";

function ProjectDetailsStep({
  form,
  errors,
  updateField,
  setFieldRef,
  todayIsoDate,
  files,
  onAddFiles,
  onRemoveFile,
}) {
  return (
    <Card className="quote-form__card">
      <h3>Detalles del proyecto</h3>
      <div className="quote-form__grid">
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
          placeholder="Cuéntanos qué producto deseas fabricar, cantidad aproximada, público objetivo, características especiales y cualquier requisito importante."
          onChange={(event) => updateField("description", event.target.value)}
          error={errors.description}
          ref={setFieldRef("description")}
        />
        <p className="quote-form__counter">{form.description.length}/2000</p>
      </div>

      <FileDropzone
        files={files}
        error={errors.attachments}
        fieldRef={setFieldRef("attachments")}
        onAddFiles={onAddFiles}
        onRemoveFile={onRemoveFile}
      />
    </Card>
  );
}

export default ProjectDetailsStep;
