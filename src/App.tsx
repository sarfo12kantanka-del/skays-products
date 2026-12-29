import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom"
import { AuthProvider } from "@/hooks/useAuth"
import { ScrollToTop } from "@/components/common/ScrollToTop"
import { PublicLayout } from "@/layouts/PublicLayout"
import { AdminLayout } from "@/layouts/AdminLayout"
import { ProtectedRoute } from "@/routes/ProtectedRoute"

import { HomePage } from "@/pages/public/HomePage"
import { ShopPage } from "@/pages/public/ShopPage"
import { ProductDetailPage } from "@/pages/public/ProductDetailPage"
import { CategoriesPage } from "@/pages/public/CategoriesPage"
import { AboutPage } from "@/pages/public/AboutPage"
import { ContactPage } from "@/pages/public/ContactPage"
import { NotFoundPage } from "@/pages/public/NotFoundPage"

import { AdminLoginPage } from "@/pages/admin/AdminLoginPage"
import { DashboardPage } from "@/pages/admin/DashboardPage"
import { ProductsAdminPage } from "@/pages/admin/ProductsAdminPage"
import { ProductFormPage } from "@/pages/admin/ProductFormPage"
import { CategoriesAdminPage } from "@/pages/admin/CategoriesAdminPage"
import { BannersAdminPage } from "@/pages/admin/BannersAdminPage"
import { EnquiriesAdminPage } from "@/pages/admin/EnquiriesAdminPage"
import { SettingsAdminPage } from "@/pages/admin/SettingsAdminPage"

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <ScrollToTop />
        <Routes>
          <Route element={<PublicLayout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/shop" element={<ShopPage />} />
            <Route path="/categories" element={<CategoriesPage />} />
            <Route path="/products/:slug" element={<ProductDetailPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>

          <Route path="/admin/login" element={<AdminLoginPage />} />
          <Route path="/admin" element={<ProtectedRoute />}>
            <Route element={<AdminLayout />}>
              <Route index element={<Navigate to="/admin/dashboard" replace />} />
              <Route path="dashboard" element={<DashboardPage />} />
              <Route path="products" element={<ProductsAdminPage />} />
              <Route path="products/new" element={<ProductFormPage />} />
              <Route path="products/:id/edit" element={<ProductFormPage />} />
              <Route path="categories" element={<CategoriesAdminPage />} />
              <Route path="banners" element={<BannersAdminPage />} />
              <Route path="enquiries" element={<EnquiriesAdminPage />} />
              <Route path="settings" element={<SettingsAdminPage />} />
            </Route>
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}
