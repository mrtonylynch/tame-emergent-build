import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import App from './App';
import { AppProvider } from './context/AppContext';
import { JournalVaultProvider } from './context/JournalVault';
import { AccountProvider, captureReferral } from './context/AccountContext';
import { ToastProvider } from './components/Toast';
import ClerkAuthProvider from './components/auth/ClerkAuthProvider';
import { SignInPage, SignUpPage } from './pages/AuthPages';
import { PaymentCancel, PaymentSuccess } from './pages/PaymentPages';
import { OwnerCoupons } from './pages/OwnerCoupons';
import './index.css';

captureReferral();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <ClerkAuthProvider>
        <AccountProvider>
          <AppProvider>
            <JournalVaultProvider>
              <ToastProvider>
                <Routes>
                  <Route path="/sign-in/*" element={<SignInPage />} />
                  <Route path="/sign-up/*" element={<SignUpPage />} />
                  <Route path="/payment/success" element={<PaymentSuccess />} />
                  <Route path="/payment/cancel" element={<PaymentCancel />} />
                  <Route path="/owner/coupons" element={<OwnerCoupons />} />
                  <Route path="*" element={<App />} />
                </Routes>
              </ToastProvider>
            </JournalVaultProvider>
          </AppProvider>
        </AccountProvider>
      </ClerkAuthProvider>
    </BrowserRouter>
  </StrictMode>,
);
