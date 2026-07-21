import Card from "../../common/Card/Card";
import Input from "../../common/Input/Input";

function ContactStep({ form, errors, updateField, setFieldRef }) {
  return (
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
  );
}

export default ContactStep;
