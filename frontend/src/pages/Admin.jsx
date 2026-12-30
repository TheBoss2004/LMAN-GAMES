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
    <section className="flex flex-row bg-bg-primary">
      <section className="flex flex-col gap-5 p-2">
        <p className="m_title text-start text-white">Workspace</p>

        <div className="flex flex-col gap-5">
          <button className="flex flex-col justify-between bg-controls-bg rounded-(--radius-card) p-(--padding-card) w-50">
            <p className="s_title text-start">Dashboard</p>
            <p className="s_text text-start">Overview</p>
          </button>
          <button className="flex flex-col justify-between bg-controls-bg rounded-(--radius-card) p-(--padding-card) w-50">
            <p className="s_title text-start">Catalogue</p>
            <p className="s_text text-start">Games & Inventory</p>
          </button>
          <button className="flex flex-col justify-between bg-controls-bg rounded-(--radius-card) p-(--padding-card) w-50">
            <p className="s_title text-start">Customers</p>
            <p className="s_text text-start">Orders & rentals</p>
          </button>
          <button className="flex flex-col justify-between bg-controls-bg rounded-(--radius-card) p-(--padding-card) w-50">
            <p className="s_title text-start">Requests</p>
            <p className="s_text text-start">New game requests</p>
          </button>
          <button className="flex flex-col justify-between bg-controls-bg rounded-(--radius-card) p-(--padding-card) w-50">
            <p className="s_title text-start">Switch user</p>
            <p className="s_text text-start">Switch user</p>
          </button>
        </div>
      </section>

      <section className="flex flex-col gap-5 bg-bg-primary w-full">
        <div className="flex flex-row justify-between m-2">
          <div className="flex flex-col justify-between">
            <p className="m_title text-white place-self-start">
              Admin dashboard
            </p>
            <p className="s_text text-taupe-300">
              Manage your store from one central workspace.
            </p>
          </div>

          <button className="text-black place-content-center w-55 bg-brand-primary py-1 px-10 rounded-xl">
            + Add game
          </button>
        </div>

        <div className="flex flex-row w-full gap-2">
          <CatalogueTitles />
          <CustomersManage />
          <RentalsManage />
          <ReviewRequests />
        </div>

        <div className="flex flex-row w-full justify-between">
          <ZeroOneCatalogueTitles />
          <ZeroTwoCustomers />
          <ZeroThreeRequests />
        </div>

        <p className="m_title text-white place-self-start px-5">Manage store</p>
        <ActionCentre />

        {/*
      <ManageCatalogue />
      <ReviewRequests />
       */}
      </section>
    </section>
  );
}
