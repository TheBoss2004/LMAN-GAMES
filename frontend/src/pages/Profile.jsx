import OrderHistory from "../components/Profile/OrderHistory.jsx";
import OutstandingFines from "../components/Profile/OutstandingFines.jsx";
import ProfileStats from "../components/Profile/ProfileStats.jsx";
import RentedGameCard from "../components/Profile/RentedGameCard.jsx";

export default function Profile() {
  return (
    <section className="flex flex-col gap-5 bg-bg-primary">
      <ProfileStats />
      <div className="flex flex-row justify-between">
        <RentedGameCard />
        <RentedGameCard />
        <RentedGameCard />
      </div>
      <OutstandingFines />
      <OrderHistory />
    </section>
  );
}
