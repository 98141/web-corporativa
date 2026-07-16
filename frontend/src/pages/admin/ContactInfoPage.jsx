import { useCallback, useEffect, useState } from "react";
import Button from "../../components/common/Button/Button";
import Input from "../../components/common/Input/Input";
import Textarea from "../../components/common/Textarea/Textarea";
import { useToast } from "../../context/ToastContext";
import {
  getContactInfoRequest,
  updateContactInfoRequest,
} from "../../services/content.service";
import { getErrorFields } from "../../utils/formErrors";
import "./contentAdmin.css";

const EMPTY_FORM = {
  phone: "",
  whatsapp: "",
  email: "",
  address: "",
  hours: "",
  facebook: "",
  instagram: "",
  linkedin: "",
  tiktok: "",
  lat: "",
  lng: "",
  coordsPaste: "",
};

function ContactInfoPage() {
  const { showSuccess } = useToast();
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const response = await getContactInfoRequest();
      const data = response.data || {};
      setForm({
        phone: data.phone || "",
        whatsapp: data.whatsapp || "",
        email: data.email || "",
        address: data.address || "",
        hours: data.hours || "",
        facebook: data.socialLinks?.facebook || "",
        instagram: data.socialLinks?.instagram || "",
        linkedin: data.socialLinks?.linkedin || "",
        tiktok: data.socialLinks?.tiktok || "",
        lat:
          data.mapCoords?.lat === null || data.mapCoords?.lat === undefined
            ? ""
            : String(data.mapCoords.lat),
        lng:
          data.mapCoords?.lng === null || data.mapCoords?.lng === undefined
            ? ""
            : String(data.mapCoords.lng),
        coordsPaste: "",
      });
      setErrors({});
    } catch {
      // Toast del interceptor
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  function updateField(name, value) {
    setForm((current) => ({ ...current, [name]: value }));
    setErrors((current) => {
      if (!current[name]) return current;
      const next = { ...current };
      delete next[name];
      return next;
    });
  }

  function applyCoordsPaste(raw) {
    const value = String(raw || "").trim();
    updateField("coordsPaste", value);
    if (!value) return;

    const match = value.match(
      /(-?\d+(?:\.\d+)?)\s*[,;\s]\s*(-?\d+(?:\.\d+)?)/
    );
    if (!match) {
      setErrors((current) => ({
        ...current,
        coordsPaste: "Formato esperado: lat,lng (ej. 4.710989,-74.072092)",
      }));
      return;
    }

    updateField("lat", match[1]);
    updateField("lng", match[2]);
    setErrors((current) => {
      const next = { ...current };
      delete next.coordsPaste;
      delete next.lat;
      delete next.lng;
      return next;
    });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);
    try {
      await updateContactInfoRequest({
        phone: form.phone.trim(),
        whatsapp: form.whatsapp.trim(),
        email: form.email.trim(),
        address: form.address.trim(),
        hours: form.hours.trim(),
        socialLinks: {
          facebook: form.facebook.trim(),
          instagram: form.instagram.trim(),
          linkedin: form.linkedin.trim(),
          tiktok: form.tiktok.trim(),
        },
        mapCoords: {
          lat: form.lat.trim() === "" ? null : form.lat.trim(),
          lng: form.lng.trim() === "" ? null : form.lng.trim(),
        },
      });
      showSuccess("Guardado correctamente");
      setForm((current) => ({ ...current, coordsPaste: "" }));
    } catch (error) {
      const fields = getErrorFields(error);
      if (fields) {
        setErrors((current) => ({ ...current, ...fields }));
      }
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <section className="content-admin">
        <p className="content-admin__hint">Cargando información de contacto…</p>
      </section>
    );
  }

  return (
    <section className="content-admin">
      <header className="content-admin__header">
        <div>
          <h2>Contacto e información</h2>
          <p>Datos singleton usados en footer, contacto y mapa.</p>
        </div>
      </header>

      <form className="content-admin__section" onSubmit={handleSubmit}>
        <h3>Datos principales</h3>

        <Input
          label="Teléfono"
          name="phone"
          value={form.phone}
          onChange={(event) => updateField("phone", event.target.value)}
          error={errors.phone}
        />

        <Input
          label="WhatsApp (con indicativo)"
          name="whatsapp"
          placeholder="573001112233"
          value={form.whatsapp}
          onChange={(event) => updateField("whatsapp", event.target.value)}
          error={errors.whatsapp}
        />
        <p className="content-admin__hint">
          Incluye el indicativo del país sin signos (+57 → 57…). Se usa para el
          enlace wa.me.
        </p>

        <Input
          label="Correo"
          name="email"
          type="email"
          value={form.email}
          onChange={(event) => updateField("email", event.target.value)}
          error={errors.email}
        />

        <Textarea
          label="Dirección"
          name="address"
          rows={3}
          value={form.address}
          onChange={(event) => updateField("address", event.target.value)}
          error={errors.address}
        />

        <Textarea
          label="Horarios"
          name="hours"
          rows={3}
          value={form.hours}
          onChange={(event) => updateField("hours", event.target.value)}
          error={errors.hours}
        />

        <h3>Redes sociales</h3>
        <Input
          label="Facebook"
          name="facebook"
          value={form.facebook}
          onChange={(event) => updateField("facebook", event.target.value)}
          error={errors.facebook || errors["socialLinks.facebook"]}
        />
        <Input
          label="Instagram"
          name="instagram"
          value={form.instagram}
          onChange={(event) => updateField("instagram", event.target.value)}
          error={errors.instagram || errors["socialLinks.instagram"]}
        />
        <Input
          label="LinkedIn"
          name="linkedin"
          value={form.linkedin}
          onChange={(event) => updateField("linkedin", event.target.value)}
          error={errors.linkedin || errors["socialLinks.linkedin"]}
        />
        <Input
          label="TikTok"
          name="tiktok"
          value={form.tiktok}
          onChange={(event) => updateField("tiktok", event.target.value)}
          error={errors.tiktok || errors["socialLinks.tiktok"]}
        />

        <h3>Coordenadas del mapa</h3>
        <Input
          label="Pega aquí lat,lng de Google Maps"
          name="coordsPaste"
          placeholder="4.710989, -74.072092"
          value={form.coordsPaste}
          onChange={(event) => applyCoordsPaste(event.target.value)}
          error={errors.coordsPaste}
        />
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: "0.75rem",
          }}
        >
          <Input
            label="Latitud"
            name="lat"
            value={form.lat}
            onChange={(event) => updateField("lat", event.target.value)}
            error={errors.lat || errors["mapCoords.lat"]}
          />
          <Input
            label="Longitud"
            name="lng"
            value={form.lng}
            onChange={(event) => updateField("lng", event.target.value)}
            error={errors.lng || errors["mapCoords.lng"]}
          />
        </div>

        <div className="content-admin__section-actions">
          <Button type="submit" loading={saving}>
            Guardar
          </Button>
        </div>
      </form>
    </section>
  );
}

export default ContactInfoPage;
