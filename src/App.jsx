import { lazy, Suspense, useEffect } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { LangProvider } from './i18n.jsx';
import { ConfigProvider, CartProvider } from './hooks.jsx';
import Layout from './components/Layout.jsx';
import Home from './pages/Home.jsx';

const page = (f) => lazy(f);
const About = page(() => import('./pages/About.jsx'));
const Portraits = page(() => import('./pages/Portraits.jsx'));
const Shop = page(() => import('./pages/Shop.jsx'));
const Print = page(() => import('./pages/Print.jsx'));
const Order = page(() => import('./pages/Order.jsx'));
const Confirm = page(() => import('./pages/Confirm.jsx'));
const GraphicDesign = page(() => import('./pages/GraphicDesign.jsx'));
const Tech = page(() => import('./pages/Tech.jsx'));
const Games = page(() => import('./pages/Games.jsx'));
const Drawings = page(() => import('./pages/Drawings.jsx'));
const IT = page(() => import('./pages/IT.jsx'));
const Stories = page(() => import('./pages/Stories.jsx'));
const StoryView = page(() => import('./pages/StoryView.jsx'));
const Admin = page(() => import('./admin/Admin.jsx'));

function Public() {
  return (
    <Routes>
      <Route path="/" element={<Layout footer={false}><Home /><HomeFooter /></Layout>} />
      <Route path="/*" element={
        <Layout>
          <Suspense fallback={<div className="wrap page" aria-busy="true" />}>
            <Routes>
              <Route path="/about" element={<About />} />
              <Route path="/portraits" element={<Portraits />} />
              <Route path="/shop" element={<Shop />} />
              <Route path="/shop/:id" element={<Print />} />
              <Route path="/order" element={<Order />} />
              <Route path="/order/done/:code" element={<Confirm />} />
              <Route path="/graphic-design" element={<GraphicDesign />} />
              <Route path="/tech" element={<Tech />} />
              <Route path="/games" element={<Games />} />
              <Route path="/drawings" element={<Drawings />} />
              <Route path="/it" element={<IT />} />
              <Route path="/stories" element={<Stories />} />
              <Route path="/stories/:id" element={<StoryView />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>
        </Layout>
      } />
    </Routes>
  );
}
import { Footer } from './components/Layout.jsx';
const HomeFooter = () => <div className="home-ftr"><Footer /></div>;

function Shell({ lang }) {
  const loc = useLocation();
  useEffect(() => {
    document.documentElement.lang = lang; document.documentElement.dir = lang === 'en' ? 'ltr' : 'rtl';
    window.scrollTo(0, 0);
  }, [lang, loc.pathname]);
  return <LangProvider lang={lang}><Public /></LangProvider>;
}

export default function App() {
  return (
    <ConfigProvider>
      <CartProvider>
        <Routes>
          <Route path="/admin/*" element={<Suspense fallback={null}><Admin /></Suspense>} />
          <Route path="/en/*" element={<Shell lang="en" />} />
          <Route path="/*" element={<Shell lang="ar" />} />
        </Routes>
      </CartProvider>
    </ConfigProvider>
  );
}
