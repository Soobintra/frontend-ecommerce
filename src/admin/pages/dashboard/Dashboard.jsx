import StatusCart from "../dashboard/components/StatsCards";
import ChartData from "../dashboard/components/ChartDataAnaly";
import Breadcrumbs from "../../../components/Breadcrumbs";
export default function Dashboard() {
  return (
    <div>
      <Breadcrumbs />
      <StatusCart className="shadow-lg" />
      <ChartData />
     
    </div>
  );
}
