import ActionCentre from "../components/adminDashboard/actionCentre.jsx";
import CatalogueTitles from "../components/adminDashboard/catalogueTitles.jsx";
import CustomersManage from "../components/adminDashboard/customersManage.jsx";
import ManageCatalogue from "../components/adminDashboard/manageCatalogue.jsx";
import RentalsManage from "../components/adminDashboard/rentalsManage.jsx";
import ReviewRequests from "../components/adminDashboard/reviewRequests.jsx";
import ZeroOneCatalogueTitles from "../components/adminDashboard/ZeroOne_catalogue.jsx";
import ZeroTwoCustomers from "../components/adminDashboard/ZeroTwo_customers.jsx";
import ZeroThreeRequests from "../components/adminDashboard/ZeroThree_requests.jsx";

export default function AdminPage() {
  return (
    <section className="flex flex-col">
      <div className="flex flex-row w-full gap-2">
        <CatalogueTitles />
        <CustomersManage />
        <RentalsManage />
        <ReviewRequests />
      </div>

      {/* <ActionCentre /> */}

      {/*
      <ManageCatalogue />
      <ReviewRequests />
      <ZeroOneCatalogueTitles />
      <ZeroTwoCustomers />
      <ZeroThreeRequests /> */}
    </section>
  );
}
