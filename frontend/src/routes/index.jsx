import { lazy, Suspense } from "react";
import { Route, Routes, useOutletContext } from "react-router-dom";
import ProtectedRoute from "./ProtectedRoute";

const AdminLayout = lazy(() => import("../layouts/AdminLayout"));
const PublicLayout = lazy(() => import("../layouts/PublicLayout"));
const LoginPage = lazy(() => import("../pages/admin/LoginPage"));
const DashboardPage = lazy(() => import("../pages/admin/DashboardPage"));
const UsersPage = lazy(() => import("../pages/admin/UsersPage"));
const DesignSystemPage = lazy(() => import("../pages/admin/DesignSystemPage"));
const QuotesPage = lazy(() => import("../pages/admin/QuotesPage"));
const QuoteDetailPage = lazy(() => import("../pages/admin/QuoteDetailPage"));
const CategoriesPage = lazy(() => import("../pages/admin/CategoriesPage"));
const ServicesPage = lazy(() => import("../pages/admin/ServicesPage"));
const AdminProductsPage = lazy(() => import("../pages/admin/ProductsPage"));
const ProductFormPage = lazy(() => import("../pages/admin/ProductFormPage"));
const ContentHomePage = lazy(() => import("../pages/admin/ContentHomePage"));
const ContentAboutPage = lazy(() => import("../pages/admin/ContentAboutPage"));
const AdminProcessPage = lazy(() => import("../pages/admin/ProcessPage"));
const FaqsPage = lazy(() => import("../pages/admin/FaqsPage"));
const TestimonialsPage = lazy(() => import("../pages/admin/TestimonialsPage"));
const ContactInfoPage = lazy(() => import("../pages/admin/ContactInfoPage"));
const LegalPage = lazy(() => import("../pages/admin/LegalPage"));
const ProfilePage = lazy(() => import("../pages/admin/ProfilePage"));

const HomePage = lazy(() => import("../pages/public/HomePage"));
const AboutPage = lazy(() => import("../pages/public/AboutPage"));
const SolutionsPage = lazy(() => import("../pages/public/SolutionsPage"));
const ServiceDetailPage = lazy(() => import("../pages/public/ServiceDetailPage"));
const ProductsPage = lazy(() => import("../pages/public/ProductsPage"));
const CategoryProductsPage = lazy(
  () => import("../pages/public/CategoryProductsPage")
);
const ProductDetailPage = lazy(() => import("../pages/public/ProductDetailPage"));
const ProcessPage = lazy(() => import("../pages/public/ProcessPage"));
const ContactPage = lazy(() => import("../pages/public/ContactPage"));
const FaqPage = lazy(() => import("../pages/public/FaqPage"));
const PublicTestimonialsPage = lazy(
  () => import("../pages/public/TestimonialsPage")
);
const PrivacyPage = lazy(() => import("../pages/public/PrivacyPage"));
const TermsPage = lazy(() => import("../pages/public/TermsPage"));
const NotFoundPage = lazy(() => import("../pages/public/NotFoundPage"));

function QuotesPageWithStats() {
  const { refreshQuoteStats } = useOutletContext() || {};
  return <QuotesPage onStatsChange={() => refreshQuoteStats?.()} />;
}

function QuoteDetailWithStats() {
  const { refreshQuoteStats } = useOutletContext() || {};
  return <QuoteDetailPage onStatsChange={() => refreshQuoteStats?.()} />;
}

function AppRoutes() {
  return (
    <Suspense fallback={null}>
      <Routes>
        <Route path="/admin/login" element={<LoginPage />} />

        <Route element={<ProtectedRoute />}>
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<DashboardPage />} />
            <Route path="solicitudes" element={<QuotesPageWithStats />} />
            <Route path="solicitudes/:id" element={<QuoteDetailWithStats />} />
            <Route path="perfil" element={<ProfilePage />} />

            <Route element={<ProtectedRoute roles={["superadmin", "admin"]} />}>
              <Route path="productos" element={<AdminProductsPage />} />
              <Route path="productos/nuevo" element={<ProductFormPage />} />
              <Route path="productos/:id/editar" element={<ProductFormPage />} />
              <Route path="categorias" element={<CategoriesPage />} />
              <Route path="servicios" element={<ServicesPage />} />
              <Route path="inicio" element={<ContentHomePage />} />
              <Route path="nosotros" element={<ContentAboutPage />} />
              <Route path="proceso" element={<AdminProcessPage />} />
              <Route path="faqs" element={<FaqsPage />} />
              <Route path="testimonios" element={<TestimonialsPage />} />
              <Route path="contacto-info" element={<ContactInfoPage />} />
              <Route path="legales" element={<LegalPage />} />
            </Route>

            <Route element={<ProtectedRoute roles={["superadmin"]} />}>
              <Route path="usuarios" element={<UsersPage />} />
              <Route path="design-system" element={<DesignSystemPage />} />
            </Route>
          </Route>
        </Route>

        <Route element={<PublicLayout />}>
          <Route index element={<HomePage />} />
          <Route path="nosotros" element={<AboutPage />} />
          <Route path="soluciones" element={<SolutionsPage />} />
          <Route path="soluciones/:slug" element={<ServiceDetailPage />} />
          <Route path="productos" element={<ProductsPage />} />
          <Route path="productos/:categoria" element={<CategoryProductsPage />} />
          <Route path="producto/:slug" element={<ProductDetailPage />} />
          <Route path="proceso-de-maquila" element={<ProcessPage />} />
          <Route path="contacto" element={<ContactPage />} />
          <Route path="preguntas-frecuentes" element={<FaqPage />} />
          <Route path="testimonios" element={<PublicTestimonialsPage />} />
          <Route path="politica-de-privacidad" element={<PrivacyPage />} />
          <Route path="terminos" element={<TermsPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </Suspense>
  );
}

export default AppRoutes;
