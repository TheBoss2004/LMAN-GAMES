import { useState } from "react";
import heroImg from "./assets/hero.png";
import reactLogo from "./assets/react.svg";
import viteLogo from "./assets/vite.svg";
import "./App.css";
import "./lman.css";
import ReturnTag from "./components/Tags/returned_tag.jsx";
import PurchasedTag from "./components/Tags/purchased_tag.jsx";
import WarningTag from "./components/Tags/warning_tag.jsx";
import GameCard from "./components/GameCard/GameCard.jsx";
import HeroCarousel from "./components/HeroCarousl/HeroCarousl.jsx";
import Navbar from "./components/navbar/navbar.jsx";
import Footer from "./components/Footer/Footer.jsx";

// Andreas' del
import { Routes, Route, Navigate } from "react-router";
import MainLayout from "./layouts/MainLayout.jsx";
import HomePage from "./pages/HomePage.jsx";
import GameDetailPage from "./pages/GameDetailPage.jsx";

// Lun's del
import AddNewGame from "./pages/AddNewGame.jsx";
import AdminPage from "./pages/Admin.jsx";
import Profile from "./pages/Profile.jsx";
import StyleTilePage from "./pages/StyleTilePage.jsx";
import AlreadyPurchasedOverlay from "./components/overlays/already_purchased.jsx";
import AlreadyRentedOverlay from "./components/overlays/already_rented.jsx";
import BuyConfirmationOverlay from "./components/overlays/buy_confirmation.jsx";
import GameUnavailableOverlay from "./components/overlays/game_unavailable.jsx";
import InsufficientStockOverlay from "./components/overlays/insufficient_stock.jsx";
import NoNotificationsOverlay from "./components/overlays/no_notifications.jsx";
import RequestSubmittedOverlay from "./components/overlays/request_submitted.jsx";
import ReturnGameOverlay from "./components/overlays/return_game.jsx";
import NotificationsOverlay from "./components/overlays/notifications.jsx";
import PayFinesOverlay from "./components/overlays/pay_fines.jsx";
import RentalLimitOverlay from "./components/overlays/rental_limit.jsx";
import RentConfirmationOverlay from "./components/overlays/rent_confirmation.jsx";
import UnpaidFinesOverlay from "./components/overlays/unpaid_fines.jsx";
import ManageCatalogue from "./components/adminDashboard/manageCatalogue.jsx";
import CustomersManage from "./components/adminDashboard/customersManage.jsx";
import RentalsManage from "./components/adminDashboard/rentalsManage.jsx";
import ReviewRequests from "./components/adminDashboard/reviewRequests.jsx";
import CatalogueTitles from "./components/adminDashboard/catalogueTitles.jsx";
import ZeroOne_CatalogueTitles from "./components/adminDashboard/ZeroOne_catalogue.jsx";
import ZeroTwo_Customers from "./components/adminDashboard/ZeroTwo_customers.jsx";
import ZeroThree_Requests from "./components/adminDashboard/ZeroThree_requests.jsx";
import ActionCentre from "./components/adminDashboard/actionCentre.jsx";
import ProfileStats from "./components/Profile/ProfileStats.jsx";
import RentedGameCard from "./components/Profile/RentedGameCard.jsx";
import OutstandingFines from "./components/Profile/OutstandingFines.jsx";
import OrderHistory from "./components/Profile/OrderHistory.jsx";

function App() {
  const [count, setCount] = useState(0);

  return (
    <>
      <Routes>
        {/* Alle sider herunder får Navbar og Footer fra MainLayout */}
        <Route element={<MainLayout />}>
          <Route path="/" element={<HomePage />} />

          {/* Indtil Games-siden findes, sendes man videre til et spil */}
          <Route path="/games" element={<Navigate to="/games/1" replace />} />
          <Route path="/games/:id" element={<GameDetailPage />} />

          <Route path="/style-tile" element={<StyleTilePage />} />
          <Route path="/add-new-game" element={<AddNewGame />} />
          <Route path="/admin" element={<AdminPage />} />
          <Route path="/profile" element={<Profile />} />

          {/* * = alle andre adresser */}
          <Route
            path="*"
            element={<h1 className="l_title">404 - siden findes ikke</h1>}
          />
        </Route>
      </Routes>
      <section>
        <Navbar />
      </section>

      <section className="flex flex-col gap-10">
        <h1 className="xxl_title">overlays</h1>

        <AlreadyPurchasedOverlay
          onClose={() => console.log("Overlay closed")}
        />
        <AlreadyRentedOverlay onClose={() => console.log("Overlay closed")} />
        <BuyConfirmationOverlay onClose={() => console.log("Overlay closed")} />
        <GameUnavailableOverlay onClose={() => console.log("Overlay closed")} />
        <InsufficientStockOverlay
          onClose={() => console.log("Overlay closed")}
        />
        <NoNotificationsOverlay onClose={() => console.log("Overlay closed")} />
        <RequestSubmittedOverlay
          onClose={() => console.log("Overlay closed")}
        />
        <ReturnGameOverlay onClose={() => console.log("Overlay closed")} />
        <NotificationsOverlay onClose={() => console.log("Overlay closed")} />
        <PayFinesOverlay onClose={() => console.log("Overlay closed")} />
        <RentalLimitOverlay onClose={() => console.log("Overlay closed")} />
        <RentConfirmationOverlay
          onClose={() => console.log("Overlay closed")}
        />
        <UnpaidFinesOverlay onClose={() => console.log("Overlay closed")} />
      </section>

      <section className="flex flex-col gap-10">
        <h1 className="xxl_title">admin dashboard</h1>
        <ManageCatalogue onClose={() => console.log("Overlay closed")} />
        <CustomersManage onClose={() => console.log("Overlay closed")} />
        <RentalsManage onClose={() => console.log("Overlay closed")} />
        <ReviewRequests onClose={() => console.log("Overlay closed")} />
        <CatalogueTitles onClose={() => console.log("Overlay closed")} />
        <ZeroOne_CatalogueTitles
          onClose={() => console.log("Overlay closed")}
        />
        <ZeroTwo_Customers onClose={() => console.log("Overlay closed")} />
        <ZeroThree_Requests onClose={() => console.log("Overlay closed")} />
        <ActionCentre onClose={() => console.log("Overlay closed")} />
      </section>

      <section className="flex flex-col gap-5">
        <h1 className="xxl_title">My profile - Components</h1>
        <ProfileStats onClose={() => console.log("Overlay closed")} />
        <RentedGameCard onClose={() => console.log("Overlay closed")} />
        <OutstandingFines onClose={() => console.log("Overlay closed")} />
        <OrderHistory onClose={() => console.log("Overlay closed")} />
      </section>

      <section id="center">
        {/* <div className="hero">
          <img src={heroImg} className="base" width="170" height="179" alt="" />
          <img src={reactLogo} className="framework" alt="React logo" />
          <img src={viteLogo} className="vite" alt="Vite logo" />
        </div>
        <div>
          <h1>Get started</h1>
          <p className="text-purple-500">
            Edit <code>src/App.jsx</code> and save to test <code>HMR</code>
          </p>
        </div>
        <button
          type="button"
          className="counter"
          onClick={() => setCount((count) => count + 1)}
        >
          Count is {count}
        </button> */}

        <h1 className="xxl_title">STYLE TILE</h1>

        <ReturnTag />
        <PurchasedTag />
        <WarningTag />

        {/* <div class="returned_tag">
          <p> Returned </p>
        </div> */}

        {/* <div class="purchased_tag">
          <p> Purchased </p>
        </div> */}
        {/* 
        <div class="warning_tag">
          <p> 7 days left </p>
        </div> */}
      </section>
      <section id="game-card">
        <GameCard
          game={{
            id: 1,
            title: "Game Title",
            ageRating: "18+",
            genre: "Action",
            platforms: "PC, PlayStation, Xbox",
            rentPrice: 59,
            stock: 10,
            colors: ["#ff6b6b", "#4ecdc9"],
          }}
        />
        <GameCard
          game={{
            id: 2,
            title: "Game Title",
            ageRating: "18+",
            genre: "Action",
            platforms: "PC, PlayStation, Xbox",
            rentPrice: 39,
            stock: 20,
            colors: ["#ff6b6b", "#4ecdc9"],
          }}
        />
        <GameCard
          game={{
            id: 3,
            title: "Game Title",
            ageRating: "18+",
            genre: "Action",
            platforms: "PC, PlayStation, Xbox",
            rentPrice: 49,
            stock: 15,
            colors: ["#ff6b6b", "#4ecdc9"],
          }}
        />
      </section>

      <section id="hero-carousel">
        <HeroCarousel
          games={[
            {
              id: 1,
              title: "Game Title 1",
              ageRating: "18+",
              genre: "Action",
              platforms: "PC, PlayStation, Xbox",
              rentPrice: 59,
              stock: 10,
              colors: ["#ff6b6b", "#4ecdc9"],
            },
            {
              id: 2,
              title: "Game Title 2",
              ageRating: "18+",
              genre: "Adventure",
              platforms: "PC, PlayStation, Xbox",
              rentPrice: 69,
              stock: 5,
              colors: ["#4ecdc9", "#ff6b6b"],
            },
          ]}
        />
      </section>

      <section id="footer">
        <Footer />
      </section>

      <div className="ticks"></div>

      <section id="next-steps">
        <div id="docs">
          <svg className="icon" role="presentation" aria-hidden="true">
            <use href="/icons.svg#documentation-icon"></use>
          </svg>
          <h2>Documentation</h2>
          <p>Your questions, answered</p>
          <ul>
            <li>
              <a href="https://vite.dev/" target="_blank">
                <img className="logo" src={viteLogo} alt="" />
                Explore Vite
              </a>
            </li>
            <li>
              <a href="https://react.dev/" target="_blank">
                <img className="button-icon" src={reactLogo} alt="" />
                Learn more
              </a>
            </li>
          </ul>
        </div>
        <div id="social">
          <svg className="icon" role="presentation" aria-hidden="true">
            <use href="/icons.svg#social-icon"></use>
          </svg>
          <h2>Connect with us</h2>
          <p>Join the Vite community</p>
          <ul>
            <li>
              <a href="https://github.com/vitejs/vite" target="_blank">
                <svg
                  className="button-icon"
                  role="presentation"
                  aria-hidden="true"
                >
                  <use href="/icons.svg#github-icon"></use>
                </svg>
                GitHub
              </a>
            </li>
            <li>
              <a href="https://chat.vite.dev/" target="_blank">
                <svg
                  className="button-icon"
                  role="presentation"
                  aria-hidden="true"
                >
                  <use href="/icons.svg#discord-icon"></use>
                </svg>
                Discord
              </a>
            </li>
            <li>
              <a href="https://x.com/vite_js" target="_blank">
                <svg
                  className="button-icon"
                  role="presentation"
                  aria-hidden="true"
                >
                  <use href="/icons.svg#x-icon"></use>
                </svg>
                X.com
              </a>
            </li>
            <li>
              <a href="https://bsky.app/profile/vite.dev" target="_blank">
                <svg
                  className="button-icon"
                  role="presentation"
                  aria-hidden="true"
                >
                  <use href="/icons.svg#bluesky-icon"></use>
                </svg>
                Bluesky
              </a>
            </li>
          </ul>
        </div>
      </section>

      <div className="ticks"></div>
      <section id="spacer"></section>
    </>
  );
}

export default App;
