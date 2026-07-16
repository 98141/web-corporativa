import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import Button from "../../components/common/Button/Button";
import ConfirmModal from "../../components/ui/ConfirmModal/ConfirmModal";
import Input from "../../components/common/Input/Input";
import Select from "../../components/common/Select/Select";
import { useToast } from "../../context/ToastContext";
import { listCategoriesAllRequest } from "../../services/categories.service";
import {
  deleteProductRequest,
  listProductsAllRequest,
  updateProductFeatureRequest,
  updateProductOrderRequest,
  updateProductPublishRequest,
} from "../../services/products.service";
import { resolveMediaUrl, toThumbPath } from "../../utils/mediaUrl";
import "./catalogAdmin.css";
import "./ProductsPage.css";

function sortProducts(list) {
  return [...list].sort((a, b) => {
    const catA = a.category?.name || "";
    const catB = b.category?.name || "";
    const catDiff = catA.localeCompare(catB, "es");
    if (catDiff !== 0) {
      return catDiff;
    }
    const orderDiff = (a.order ?? 0) - (b.order ?? 0);
    if (orderDiff !== 0) {
      return orderDiff;
    }
    return String(a.name || "").localeCompare(String(b.name || ""), "es");
  });
}

function categoryIdOf(product) {
  return String(product.category?._id || product.category || "");
}

function sortNewestProducts(list) {
  return [...list].sort((a, b) => {
    const dateA = new Date(a.createdAt || 0).getTime();
    const dateB = new Date(b.createdAt || 0).getTime();
    const timeA = Number.isFinite(dateA) ? dateA : 0;
    const timeB = Number.isFinite(dateB) ? dateB : 0;

    if (timeA !== timeB) {
      return timeB - timeA;
    }

    return String(b._id || "").localeCompare(String(a._id || ""));
  });
}

function moveWithinCategory(list, id, direction, updatedItem) {
  const sorted = sortProducts(list);
  const product = sorted.find((item) => item._id === id);
  if (!product) {
    return sorted;
  }

  const categoryId = categoryIdOf(product);
  const siblings = sorted.filter((item) => categoryIdOf(item) === categoryId);
  const index = siblings.findIndex((item) => item._id === id);
  const target = direction === "up" ? index - 1 : index + 1;

  if (index < 0 || target < 0 || target >= siblings.length) {
    return sorted.map((item) =>
      item._id === id ? { ...item, ...updatedItem } : item
    );
  }

  const nextSiblings = [...siblings];
  const [removed] = nextSiblings.splice(index, 1);
  nextSiblings.splice(target, 0, { ...removed, ...updatedItem });
  const reindexed = nextSiblings.map((item, order) => ({ ...item, order }));

  const byId = new Map(reindexed.map((item) => [item._id, item]));
  return sortProducts(
    sorted.map((item) => (byId.has(item._id) ? byId.get(item._id) : item))
  );
}

function ProductsPage() {
  const navigate = useNavigate();
  const { showSuccess } = useToast();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [categoryFilter, setCategoryFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  useEffect(() => {
    const timer = setTimeout(() => setSearch(searchInput.trim()), 400);
    return () => clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    async function load() {
      try {
        const [productsResponse, categoriesResponse] = await Promise.all([
          listProductsAllRequest(),
          listCategoriesAllRequest(),
        ]);
        setProducts(productsResponse.data || []);
        setCategories(categoriesResponse.data || []);
      } catch {
        // Toast del interceptor
      }
    }

    load();
  }, []);

  const filtered = useMemo(() => {
    const matches = products.filter((product) => {
      if (categoryFilter && categoryIdOf(product) !== categoryFilter) {
        return false;
      }

      if (statusFilter === "published" && !product.published) {
        return false;
      }

      if (statusFilter === "draft" && product.published) {
        return false;
      }

      if (search) {
        const haystack = [
          product.name,
          product.shortDesc,
          ...(product.tags || []),
          product.category?.name,
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();

        if (!haystack.includes(search.toLowerCase())) {
          return false;
        }
      }

      return true;
    });

    return sortNewestProducts(matches);
  }, [products, categoryFilter, statusFilter, search]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const visibleProducts = useMemo(() => {
    const start = (page - 1) * pageSize;
    return filtered.slice(start, start + pageSize);
  }, [filtered, page, pageSize]);

  useEffect(() => {
    setPage(1);
  }, [categoryFilter, statusFilter, search, pageSize]);

  useEffect(() => {
    if (page > totalPages) {
      setPage(totalPages);
    }
  }, [page, totalPages]);

  function canMove(product, direction) {
    const siblings = sortProducts(products).filter(
      (item) => categoryIdOf(item) === categoryIdOf(product)
    );
    const index = siblings.findIndex((item) => item._id === product._id);
    if (direction === "up") {
      return index > 0;
    }
    return index >= 0 && index < siblings.length - 1;
  }

  async function handleMove(product, direction) {
    setSaving(true);
    try {
      const response = await updateProductOrderRequest(product._id, direction);
      setProducts((current) =>
        moveWithinCategory(current, product._id, direction, response.data)
      );
      showSuccess("Guardado correctamente");
    } catch {
      // Toast del interceptor
    } finally {
      setSaving(false);
    }
  }

  async function handleToggleFeature(product) {
    setSaving(true);
    try {
      const response = await updateProductFeatureRequest(
        product._id,
        !product.featured
      );
      setProducts((current) =>
        current.map((item) =>
          item._id === product._id ? { ...item, ...response.data } : item
        )
      );
      showSuccess("Guardado correctamente");
    } catch {
      // Toast del interceptor
    } finally {
      setSaving(false);
    }
  }

  async function handleTogglePublish(product) {
    setSaving(true);
    try {
      const response = await updateProductPublishRequest(
        product._id,
        !product.published
      );
      setProducts((current) =>
        current.map((item) =>
          item._id === product._id ? { ...item, ...response.data } : item
        )
      );
      showSuccess("Guardado correctamente");
    } catch {
      // Toast del interceptor
    } finally {
      setSaving(false);
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) {
      return;
    }

    setSaving(true);
    try {
      await deleteProductRequest(deleteTarget._id);
      setProducts((current) =>
        current.filter((item) => item._id !== deleteTarget._id)
      );
      showSuccess("Guardado correctamente");
      setDeleteTarget(null);
    } catch {
      // Toast del interceptor
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="catalog-admin products-admin">
      <header className="catalog-admin__header">
        <div>
          <h2>Productos</h2>
          <p>Catálogo de maquila: fichas, destacados y publicación.</p>
        </div>
        <Button onClick={() => navigate("/admin/productos/nuevo")}>
          Nuevo producto
        </Button>
      </header>

      <div className="products-admin__filters">
        <Select
          label="Categoría"
          name="categoryFilter"
          value={categoryFilter}
          onChange={(event) => setCategoryFilter(event.target.value)}
        >
          <option value="">Todas</option>
          {categories.map((category) => (
            <option key={category._id} value={category._id}>
              {category.name}
            </option>
          ))}
        </Select>

        <Select
          label="Estado"
          name="statusFilter"
          value={statusFilter}
          onChange={(event) => setStatusFilter(event.target.value)}
        >
          <option value="all">Todos</option>
          <option value="published">Publicados</option>
          <option value="draft">Borradores</option>
        </Select>

        <Input
          label="Buscar"
          name="search"
          placeholder="Nombre, etiqueta..."
          value={searchInput}
          onChange={(event) => setSearchInput(event.target.value)}
        />

        <Select
          label="Productos por página"
          name="pageSize"
          value={pageSize}
          onChange={(event) => setPageSize(Number(event.target.value))}
        >
          {[10, 20, 50, 100].map((size) => (
            <option key={size} value={size}>
              {size}
            </option>
          ))}
        </Select>
      </div>

      <div className="catalog-admin__table-wrap">
        {filtered.length === 0 ? (
          <p className="catalog-admin__empty">
            No hay productos con estos filtros.
          </p>
        ) : (
          <table className="catalog-admin__table">
            <thead>
              <tr>
                <th>Orden público</th>
                <th>Imagen</th>
                <th>Nombre</th>
                <th>Categoría</th>
                <th>Etiquetas</th>
                <th>Destacado</th>
                <th>Estado</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {visibleProducts.map((product) => {
                const cover = product.images?.[0] || "";
                const thumb = cover
                  ? resolveMediaUrl(toThumbPath(cover))
                  : "";

                return (
                  <tr key={product._id}>
                    <td>
                      <div className="catalog-admin__order">
                        <button
                          type="button"
                          className="catalog-admin__order-btn"
                          aria-label="Subir"
                          disabled={saving || !canMove(product, "up")}
                          onClick={() => handleMove(product, "up")}
                        >
                          ▲
                        </button>
                        <button
                          type="button"
                          className="catalog-admin__order-btn"
                          aria-label="Bajar"
                          disabled={saving || !canMove(product, "down")}
                          onClick={() => handleMove(product, "down")}
                        >
                          ▼
                        </button>
                      </div>
                    </td>
                    <td>
                      {thumb ? (
                        <img
                          className="catalog-admin__thumb"
                          src={thumb}
                          alt=""
                          onError={(event) => {
                            event.currentTarget.src = resolveMediaUrl(cover);
                          }}
                        />
                      ) : (
                        <span className="catalog-admin__thumb catalog-admin__thumb--empty">
                          —
                        </span>
                      )}
                    </td>
                    <td>{product.name}</td>
                    <td>{product.category?.name || "—"}</td>
                    <td>
                      <div className="products-admin__tags">
                        {(product.tags || []).length
                          ? product.tags.map((tag) => (
                              <span key={tag} className="products-admin__tag">
                                {tag}
                              </span>
                            ))
                          : "—"}
                      </div>
                    </td>
                    <td>
                      <button
                        type="button"
                        className={`products-admin__star ${
                          product.featured ? "products-admin__star--on" : ""
                        }`}
                        aria-label={
                          product.featured
                            ? "Quitar de destacados"
                            : "Marcar como destacado"
                        }
                        disabled={saving}
                        onClick={() => handleToggleFeature(product)}
                      >
                        ★
                      </button>
                    </td>
                    <td>
                      <span
                        className={`catalog-admin__badge ${
                          product.published
                            ? "catalog-admin__badge--published"
                            : "catalog-admin__badge--draft"
                        }`}
                      >
                        {product.published ? "Publicado" : "Borrador"}
                      </span>
                    </td>
                    <td>
                      <div className="catalog-admin__actions">
                        <Button
                          size="sm"
                          variant="ghost"
                          to={`/admin/productos/${product._id}/editar`}
                        >
                          Editar
                        </Button>
                        <Button
                          size="sm"
                          variant="secondary"
                          disabled={saving}
                          onClick={() => handleTogglePublish(product)}
                        >
                          {product.published ? "Despublicar" : "Publicar"}
                        </Button>
                        <Button
                          size="sm"
                          variant="danger"
                          onClick={() => setDeleteTarget(product)}
                        >
                          Eliminar
                        </Button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {filtered.length > 0 ? (
        <div className="products-admin__pagination">
          <Button
            type="button"
            size="sm"
            variant="ghost"
            disabled={page <= 1}
            onClick={() => setPage((current) => current - 1)}
          >
            Anterior
          </Button>
          <span>
            Página {page} de {totalPages} · {filtered.length} productos
          </span>
          <Button
            type="button"
            size="sm"
            variant="ghost"
            disabled={page >= totalPages}
            onClick={() => setPage((current) => current + 1)}
          >
            Siguiente
          </Button>
        </div>
      ) : null}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Eliminar producto"
        message={`El producto se ocultará del sitio (borrado lógico). ¿Eliminar ${deleteTarget?.name || ""}?`}
        variant="danger"
        confirmText="Sí, eliminar"
        loading={saving}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
      />
    </section>
  );
}

export default ProductsPage;
