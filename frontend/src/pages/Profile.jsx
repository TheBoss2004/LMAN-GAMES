import OrderHistory from "../components/Profile/OrderHistory.jsx";
import OutstandingFines from "../components/Profile/OutstandingFines.jsx";
import ProfileStats from "../components/Profile/ProfileStats.jsx";
import RentedGameCard from "../components/Profile/RentedGameCard.jsx";

export default function Profile() {
  return (
    <section className="flex flex-col gap-5">
      <ProfileStats />
      <div className="flex flex-row gap-3">
        <RentedGameCard />
        <RentedGameCard />
        <RentedGameCard />
      </div>
      <OutstandingFines />
      <OrderHistory />
    </section>
  );
}
