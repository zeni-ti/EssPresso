import { Routes, Route } from "react-router";
import Layout from "./components/Layout.jsx";
import Home from "./pages/Home.jsx";
import Menu from "./pages/Menu.jsx";
import MenuItemDetail from "./pages/MenuItemDetail.jsx";
import Contact from "./pages/Contact.jsx";
import MessageSent from "./pages/MessageSent.jsx";
import NotFound from "./pages/NotFound.jsx";
import Admin from "./pages/Admin.jsx";
import Reserve from "./pages/Reserve.jsx";
import PreOrder from "./pages/PreOrder.jsx";

// App.jsx is only the list of routes.
// The layout route has no path: it draws the navbar and footer around every page with <Outlet />.
export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
        <Route path="/menu" element={<Menu />} />
        <Route path="/menu/:id" element={<MenuItemDetail />} />
        <Route path="/reserve" element={<Reserve />} />
        <Route path="/pre-order" element={<PreOrder />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/message-sent" element={<MessageSent />} />
        <Route path="/admin" element={<Admin />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
