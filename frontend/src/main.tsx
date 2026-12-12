import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Outlet, Route, Routes } from 'react-router';
import { RequireLogin } from './components/RequireLogin';
import { SiteNav } from './components/SiteNav';
import './index.css';
import { BookingsPage } from './pages/BookingsPage';
import { EventsPage } from './pages/EventsPage';
import { LoginPage } from './pages/LoginPage';
import { SignUpPage } from './pages/SignUpPage';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <Routes>
        <Route element={<RequireLogin />}>
          <Route
            element={
              <>
                <SiteNav />
                <Outlet />
              </>
            }
          >
            <Route path="/" element={<EventsPage />} />
            <Route path="/bookings" element={<BookingsPage />} />
          </Route>
        </Route>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignUpPage />} />
      </Routes>
    </BrowserRouter>
  </StrictMode>,
);
