import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Layout } from '@/components/Layout';
import { PermissionGuard } from '@/components/PermissionGuard';
import { Dashboard } from '@/pages/Dashboard';
import { Incoming } from '@/pages/Incoming';
import { IncomingDetail } from '@/pages/IncomingDetail';
import { Outgoing } from '@/pages/Outgoing';
import { OutgoingDetail } from '@/pages/OutgoingDetail';
import { Stock } from '@/pages/Stock';
import { Adjustments } from '@/pages/Adjustments';
import { AdjustmentDetail } from '@/pages/AdjustmentDetail';
import { Masters } from '@/pages/Masters';
import { Users } from '@/pages/Users';
import { SettingsPage } from '@/pages/Settings';
import { Reports } from '@/pages/Reports';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<PermissionGuard permission="dashboard.view"><Dashboard /></PermissionGuard>} />
          <Route path="/incoming" element={<PermissionGuard permission="grn.view"><Incoming /></PermissionGuard>} />
          <Route path="/incoming/:id" element={<PermissionGuard permission="grn.view"><IncomingDetail /></PermissionGuard>} />
          <Route path="/outgoing" element={<PermissionGuard permission="issue.view"><Outgoing /></PermissionGuard>} />
          <Route path="/outgoing/:id" element={<PermissionGuard permission="issue.view"><OutgoingDetail /></PermissionGuard>} />
          <Route path="/stock" element={<PermissionGuard permission="stock.view"><Stock /></PermissionGuard>} />
          <Route path="/adjustments" element={<PermissionGuard permission="adjustment.view"><Adjustments /></PermissionGuard>} />
          <Route path="/adjustments/:id" element={<PermissionGuard permission="adjustment.view"><AdjustmentDetail /></PermissionGuard>} />
          <Route path="/masters" element={<PermissionGuard permission="masters.view"><Masters /></PermissionGuard>} />
          <Route path="/users" element={<PermissionGuard permission="users.view"><Users /></PermissionGuard>} />
          <Route path="/reports" element={<PermissionGuard permission="reports.view"><Reports /></PermissionGuard>} />
          <Route path="/settings" element={<PermissionGuard permission="settings.manage"><SettingsPage /></PermissionGuard>} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
