import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import Button from "../../components/common/Button/Button";
import Input from "../../components/common/Input/Input";
import Select from "../../components/common/Select/Select";
import UserAvatar from "../../components/ui/UserAvatar/UserAvatar";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { getErrorMessage } from "../../services/api";
import {
  exportQuotesRequest,
  getQuoteStatsRequest,
  listCategoriesRequest,
  listQuotesRequest,
} from "../../services/quotes.service";
import { listAssigneesRequest } from "../../services/users.service";
import {
  FORMULA_LABELS,
  QUOTE_STATUS_LABELS,
  QUOTE_STATUSES,
  formatQuoteDate,
  getStatusBadgeClass,
} from "../../utils/quoteLabels";
import { getQuoteItemsSummary } from "../../utils/quoteProject";
import "./QuotesPage.css";

function QuotesPage({ onStatsChange }) {
  const { hasRole } = useAuth();
  const { showError, showSuccess } = useToast();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const canManageAssignees = hasRole("admin", "superadmin");
  const isAdvisor = hasRole("asesor");

  const [stats, setStats] = useState(null);
  const [assignees, setAssignees] = useState([]);
  const [categories, setCategories] = useState([]);
  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);
  const [searchInput, setSearchInput] = useState(searchParams.get("search") || "");

  const filters = useMemo(
    () => ({
      search: searchParams.get("search") || "",
      status: searchParams.get("status") || "",
      from: searchParams.get("from") || "",
      to: searchParams.get("to") || "",
      assignedTo: searchParams.get("assignedTo") || "",
      category: searchParams.get("category") || "",
      page: Number(searchParams.get("page") || 1),
    }),
    [searchParams]
  );

  const updateParams = useCallback(
    (patch, { resetPage = true } = {}) => {
      const next = new URLSearchParams(searchParams);
      Object.entries(patch).forEach(([key, value]) => {
        if (value === undefined || value === null || value === "") {
          next.delete(key);
        } else {
          next.set(key, String(value));
        }
      });
      if (resetPage && patch.page === undefined) {
        next.delete("page");
      }
      setSearchParams(next);
    },
    [searchParams, setSearchParams]
  );

  const loadStats = useCallback(async () => {
    try {
      const response = await getQuoteStatsRequest({ skipLoading: true });
      setStats(response.data);
      onStatsChange?.(response.data);
    } catch (error) {
      showError(getErrorMessage(error, "No fue posible cargar estadísticas"));
    }
  }, [onStatsChange, showError]);

  const loadQuotes = useCallback(async () => {
    try {
      const params = {
        page: filters.page,
        limit: 10,
      };
      if (filters.search) params.search = filters.search;
      if (filters.status) params.status = filters.status;
      if (filters.from) params.from = filters.from;
      if (filters.to) params.to = filters.to;
      if (filters.assignedTo) params.assignedTo = filters.assignedTo;
      if (filters.category) params.category = filters.category;

      const response = await listQuotesRequest(params);
      setItems(response.data.items || []);
      setTotal(response.data.total || 0);
      setPages(response.data.pages || 1);
    } catch (error) {
      showError(getErrorMessage(error, "No fue posible cargar las solicitudes"));
    }
  }, [filters, showError]);

  useEffect(() => {
    let cancelled = false;
    listCategoriesRequest({ skipLoading: true })
      .then((response) => {
        if (!cancelled) setCategories(response.data || []);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  useEffect(() => {
    loadQuotes();
  }, [loadQuotes]);

  useEffect(() => {
    if (!canManageAssignees) return undefined;
    let cancelled = false;

    async function loadAssignees() {
      try {
        const response = await listAssigneesRequest({ skipLoading: true });
        if (!cancelled) setAssignees(response.data || []);
      } catch {
        // Silencioso: el listado sigue funcionando sin filtro de responsable.
      }
    }

    loadAssignees();
    return () => {
      cancelled = true;
    };
  }, [canManageAssignees]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      if (searchInput !== filters.search) {
        updateParams({ search: searchInput });
      }
    }, 400);
    return () => window.clearTimeout(timer);
  }, [searchInput, filters.search, updateParams]);

  async function handleExport() {
    try {
      const params = {};
      if (filters.search) params.search = filters.search;
      if (filters.status) params.status = filters.status;
      if (filters.from) params.from = filters.from;
      if (filters.to) params.to = filters.to;
      if (filters.assignedTo) params.assignedTo = filters.assignedTo;
      if (filters.category) params.category = filters.category;

      const response = await exportQuotesRequest(params);
      const blob = new Blob([response.data], {
        type: "text/csv;charset=utf-8;",
      });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `cotizaciones-${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      showSuccess("Exportación generada correctamente");
    } catch (error) {
      showError(getErrorMessage(error, "No fue posible exportar"));
    }
  }

  return (
    <section className="quotes-page">
      <header className="quotes-page__header">
        <div>
          <h2>Solicitudes</h2>
          <p>
            {isAdvisor
              ? "Estás viendo las solicitudes asignadas a ti."
              : "Bandeja de cotizaciones del panel comercial."}
          </p>
        </div>
      </header>

      <div className="quotes-page__stats">
        {QUOTE_STATUSES.map((status) => {
          const count = isAdvisor
            ? stats?.assignedToMe?.byStatus?.[status] || 0
            : stats?.byStatus?.[status] || 0;
          const active = filters.status === status;
          return (
            <button
              key={status}
              type="button"
              className={`quotes-page__stat ${active ? "is-active" : ""}`}
              onClick={() =>
                updateParams({ status: active ? "" : status })
              }
            >
              <strong>{count}</strong>
              <span>{QUOTE_STATUS_LABELS[status]}</span>
            </button>
          );
        })}
      </div>

      <div className="quotes-page__filters">
        <Input
          label="Buscar"
          name="search"
          placeholder="Nombre, empresa o producto"
          value={searchInput}
          onChange={(event) => setSearchInput(event.target.value)}
        />
        <Select
          label="Estado"
          name="status"
          value={filters.status}
          onChange={(event) => updateParams({ status: event.target.value })}
        >
          <option value="">Todos</option>
          {QUOTE_STATUSES.map((status) => (
            <option key={status} value={status}>
              {QUOTE_STATUS_LABELS[status]}
            </option>
          ))}
        </Select>
        <Select
          label="Categoría"
          name="category"
          value={filters.category}
          onChange={(event) => updateParams({ category: event.target.value })}
        >
          <option value="">Todas</option>
          {categories.map((category) => (
            <option key={category._id} value={category._id}>
              {category.name}
            </option>
          ))}
        </Select>
        <Input
          label="Desde"
          name="from"
          type="date"
          value={filters.from}
          onChange={(event) => updateParams({ from: event.target.value })}
        />
        <Input
          label="Hasta"
          name="to"
          type="date"
          value={filters.to}
          onChange={(event) => updateParams({ to: event.target.value })}
        />
        {canManageAssignees ? (
          <Select
            label="Responsable"
            name="assignedTo"
            value={filters.assignedTo}
            onChange={(event) => updateParams({ assignedTo: event.target.value })}
          >
            <option value="">Todos</option>
            {assignees.map((user) => (
              <option key={user._id} value={user._id}>
                {user.name}
              </option>
            ))}
          </Select>
        ) : null}
        {canManageAssignees ? (
          <div className="quotes-page__export">
            <Button type="button" variant="secondary" onClick={handleExport}>
              Exportar CSV
            </Button>
          </div>
        ) : null}
      </div>

      <div className="quotes-page__table-wrap">
        {items.length === 0 ? (
          <div className="quotes-page__empty">
            <h3>No hay solicitudes con estos filtros</h3>
            <p>Ajusta la búsqueda o limpia los filtros para ver más resultados.</p>
          </div>
        ) : (
          <table className="quotes-page__table">
            <thead>
              <tr>
                <th>Fecha</th>
                <th>Empresa</th>
                <th>Contacto</th>
                <th>Categoría / producto</th>
                <th>Fórmula</th>
                <th>Estado</th>
                <th>Responsable</th>
                <th>Acción</th>
              </tr>
            </thead>
            <tbody>
              {items.map((quote) => {
                const projectSummary = getQuoteItemsSummary(quote);
                return (
                <tr key={quote._id} className={quote.status === "nueva" ? "is-new" : ""}>
                  <td>
                    <span className="quotes-page__date-cell">
                      {quote.status === "nueva" ? (
                        <span className="quotes-page__dot" aria-label="Nueva" />
                      ) : null}
                      {formatQuoteDate(quote.createdAt)}
                    </span>
                  </td>
                  <td>{quote.contact?.company}</td>
                  <td>{quote.contact?.name}</td>
                  <td>
                    <span title={projectSummary.detail}>
                      {projectSummary.label}
                    </span>
                  </td>
                  <td>
                    <span className="quote-badge quote-badge--formula">
                      {FORMULA_LABELS[quote.project?.formulaSource] ||
                        quote.project?.formulaSource}
                    </span>
                  </td>
                  <td>
                    <span className={getStatusBadgeClass(quote.status)}>
                      {QUOTE_STATUS_LABELS[quote.status] || quote.status}
                    </span>
                  </td>
                  <td>
                    {quote.assignedTo ? (
                      <span className="quotes-page__assignee">
                        <UserAvatar user={quote.assignedTo} size="sm" />
                        {quote.assignedTo.name}
                      </span>
                    ) : (
                      "Sin asignar"
                    )}
                  </td>
                  <td>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => navigate(`/admin/solicitudes/${quote._id}`)}
                    >
                      Ver
                    </Button>
                  </td>
                </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {pages > 1 ? (
        <div className="quotes-page__pagination">
          <Button
            size="sm"
            variant="ghost"
            disabled={filters.page <= 1}
            onClick={() => updateParams({ page: filters.page - 1 }, { resetPage: false })}
          >
            Anterior
          </Button>
          <span>
            Página {filters.page} de {pages} · {total} solicitudes
          </span>
          <Button
            size="sm"
            variant="ghost"
            disabled={filters.page >= pages}
            onClick={() => updateParams({ page: filters.page + 1 }, { resetPage: false })}
          >
            Siguiente
          </Button>
        </div>
      ) : null}
    </section>
  );
}

export default QuotesPage;
