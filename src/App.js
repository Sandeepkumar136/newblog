import React from "react";
import { BrowserRouter as Router, Routes, Route, Link} from "react-router-dom";
import PublicDetail from "./pages/PublicDetail";
import AdminPage from "./pages/AdminPage";
import PublicList from "./pages/PList";

const App = () => {
  return (
    <>
      <Router>
              <nav style={{ padding: 12, borderBottom: '1px solid #eee', display: 'flex', gap: 12 }}>
        <Link to="/">Blog</Link>
        <Link to="/admin">Admin</Link>
      </nav>
        <Routes>
          <Route path="/" element={<PublicList />} />
          <Route path="/blog/:id" element={<PublicDetail />} />
          <Route path="/admin" element={<AdminPage />} />
        </Routes>
      </Router>
    </>
  );
};

export default App;
