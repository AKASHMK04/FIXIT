import DashboardLayout from '../../components/layout/DashboardLayout';
import { ServiceDiscoveryView } from '../public/ServicesPage';

const CustomerFindServicesPage = () => {
  return (
    <DashboardLayout
      title="Find Services"
      subtitle="Search verified professionals, filter by category, location, rating, and estimated price."
    >
      <ServiceDiscoveryView embedded />
    </DashboardLayout>
  );
};

export default CustomerFindServicesPage;
