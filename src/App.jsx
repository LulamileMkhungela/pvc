import React, { useEffect } from 'react';
import { Routes, Route, useLocation, Navigate } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import Home from './pages/Home.jsx';
import About from './pages/About.jsx';
import College from './pages/College.jsx';
import HighSchool from './pages/HighSchool.jsx';
import Programmes from './pages/Programmes.jsx';
import StudyOnline from './pages/StudyOnline.jsx';
import Finance from './pages/Finance.jsx';
import Apply from './pages/Apply.jsx';
import CollegeApply from './pages/CollegeApply.jsx';
import HighSchoolApply from './pages/HighSchoolApply.jsx';
import Shop from './pages/Shop.jsx';
import CategoryPage from './pages/CategoryPage.jsx';
import ProductPage from './pages/ProductPage.jsx';
import CartPage from './pages/CartPage.jsx';
import Checkout from './pages/Checkout.jsx';
import OrderConfirmation from './pages/OrderConfirmation.jsx';
import PaymentSuccess from './pages/PaymentSuccess.jsx';
import PaymentCancelled from './pages/PaymentCancelled.jsx';
import PaymentFailed from './pages/PaymentFailed.jsx';
import PaymentDemo from './pages/PaymentDemo.jsx';
import News from './pages/News.jsx';
import Gallery from './pages/Gallery.jsx';
import { SchoolProgrammeList, SchoolProgrammeDetail } from './pages/SchoolProgrammes.jsx';
import Contact from './pages/Contact.jsx';
import NotFound from './pages/NotFound.jsx';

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
