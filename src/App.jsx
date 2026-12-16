import React, { lazy, useEffect } from 'react';
import { Routes, Route, useLocation, Navigate } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import Home from './pages/Home.jsx';
const About = lazy(() => import('./pages/About.jsx'));
const College = lazy(() => import('./pages/College.jsx'));
const HighSchool = lazy(() => import('./pages/HighSchool.jsx'));
const Programmes = lazy(() => import('./pages/Programmes.jsx'));
const StudyOnline = lazy(() => import('./pages/StudyOnline.jsx'));
const Finance = lazy(() => import('./pages/Finance.jsx'));
const Apply = lazy(() => import('./pages/Apply.jsx'));
const CollegeApply = lazy(() => import('./pages/CollegeApply.jsx'));
const HighSchoolApply = lazy(() => import('./pages/HighSchoolApply.jsx'));
const Shop = lazy(() => import('./pages/Shop.jsx'));
const CategoryPage = lazy(() => import('./pages/CategoryPage.jsx'));
const ProductPage = lazy(() => import('./pages/ProductPage.jsx'));
const CartPage = lazy(() => import('./pages/CartPage.jsx'));
const Checkout = lazy(() => import('./pages/Checkout.jsx'));
const OrderConfirmation = lazy(() => import('./pages/OrderConfirmation.jsx'));
const PaymentSuccess = lazy(() => import('./pages/PaymentSuccess.jsx'));
const PaymentCancelled = lazy(() => import('./pages/PaymentCancelled.jsx'));
const PaymentFailed = lazy(() => import('./pages/PaymentFailed.jsx'));
const PaymentDemo = lazy(() => import('./pages/PaymentDemo.jsx'));
const News = lazy(() => import('./pages/News.jsx'));
const Gallery = lazy(() => import('./pages/Gallery.jsx'));
const Contact = lazy(() => import('./pages/Contact.jsx'));
const NotFound = lazy(() => import('./pages/NotFound.jsx'));
const SchoolProgrammeList = lazy(() => import('./pages/SchoolProgrammes.jsx').then(m => ({ default: m.SchoolProgrammeList })));
const SchoolProgrammeDetail = lazy(() => import('./pages/SchoolProgrammes.jsx').then(m => ({ default: m.SchoolProgrammeDetail })));

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [pathname]);
  return null;
}

export default function App() {
  return (
    <>
      <ScrollToTop />
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/college" element={<College />} />
          <Route path="/high-school" element={<HighSchool />} />
          <Route path="/programmes" element={<Programmes />} />
          <Route path="/school/full-time" element={<Navigate to="/programmes" replace />} />
          <Route path="/school/rewrite" element={<SchoolProgrammeList rewrite />} />
          <Route path="/school/programmes/:slug" element={<SchoolProgrammeDetail />} />
          <Route path="/study-online" element={<StudyOnline />} />
          <Route path="/finance" element={<Finance />} />
          <Route path="/apply" element={<Apply />} />
          <Route path="/apply/college" element={<CollegeApply />} />
          <Route path="/apply/high-school" element={<HighSchoolApply />} />
          <Route path="/shop" element={<Shop />} />
          <Route path="/shop/:categorySlug" element={<CategoryPage />} />
          <Route path="/product/:slug" element={<ProductPage />} />
          <Route path="/cart" element={<CartPage />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/order/:ref" element={<OrderConfirmation />} />
          <Route path="/payment/success" element={<PaymentSuccess />} />
          <Route path="/payment/cancelled" element={<PaymentCancelled />} />
          <Route path="/payment/failed" element={<PaymentFailed />} />
          <Route path="/payment/demo" element={<PaymentDemo />} />
          <Route path="/news" element={<News />} />
          <Route path="/gallery" element={<Gallery />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </>
  );
}
