import React, { Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ConfigProvider, Spin } from 'antd';
import zhCN from 'antd/locale/zh_CN';
import enUS from 'antd/locale/en_US';
import { useTranslation } from 'react-i18next';
import './locales';

// 懒加载页面组件
const LandingPage = React.lazy(() => import('@/pages/Landing'));
const LoginPage = React.lazy(() => import('@/pages/Auth/Login'));
const RegisterPage = React.lazy(() => import('@/pages/Auth/Register'));

// 各角色主页面
const CustomerApp = React.lazy(() => import('@/pages/Customer'));
const MerchantApp = React.lazy(() => import('@/pages/Merchant'));
const DeliveryApp = React.lazy(() => import('@/pages/Delivery'));
const DriverApp = React.lazy(() => import('@/pages/Driver'));
const AdminApp = React.lazy(() => import('@/pages/Admin'));

const App: React.FC = () => {
  const { i18n } = useTranslation();
  const currentLanguage = i18n.language;

  // 根据当前语言设置Ant Design的语言包
  const antdLocale = currentLanguage === 'zh' ? zhCN : enUS;

  return (
    <ConfigProvider locale={antdLocale}>
      <Router>
        <Suspense fallback={<Spin size="large" style={{ display: 'block', textAlign: 'center', marginTop: 100 }} />}>
          <Routes>
            {/* 首页 */}
            <Route path="/" element={<LandingPage />} />
            
            {/* 认证相关路由 */}
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register/:role" element={<RegisterPage />} />
            
            {/* 各角色应用路由 */}
            <Route path="/customer/*" element={<CustomerApp />} />
            <Route path="/merchant/*" element={<MerchantApp />} />
            <Route path="/delivery/*" element={<DeliveryApp />} />
            <Route path="/driver/*" element={<DriverApp />} />
            <Route path="/admin/*" element={<AdminApp />} />
            
            {/* 404重定向 */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </Router>
    </ConfigProvider>
  );
};

export default App;