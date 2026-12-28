import { Link, NavLink } from "react-router";
import "../../lman.css";

function Navbar() {
  // NavLink fortæller selv, om linket er aktivt (isActive)
  const linkClass = ({ isActive }) =>
    isActive ? "text-brand-primary" : "text-white hover:text-brand-primary";

  return (
    <>
      <section className="flex flex-row justify-between w-full px-5 bg-nav-bg py-3">
        {/* Logo og navn er nu et link til forsiden */}
        <Link
          to="/"
          className="place-self-start flex flex-row gap-2 w-full place-items-center"
        >
          <img src="/lman_logo.svg" alt="LMAN GAMES Logo" className="h-10" />

          <p className="l_header text-white">LMAN GAMES</p>
        </Link>

        <div className="flex flex-row place-self-end gap-4 w-auto mx-5 my-auto">
          <NavLink to="/" end className={linkClass}>
            Home
          </NavLink>
          <NavLink to="/games" className={linkClass}>
            Games
          </NavLink>
          <NavLink to="/profile" className={linkClass}>
            Profile
          </NavLink>
        </div>

        <div className="flex flex-row gap-4 w-auto bg-controls-bg rounded-full">
          {/* preventDefault: ellers genindlæser siden, når man trykker Enter */}
          <form
            className="flex flex-row gap-2 w-auto ml-2"
            onSubmit={(event) => event.preventDefault()}
          >
            <img
              className="w-5 h-5 my-auto"
              src="/search.svg"
              alt="Search Icon"
            />
            <input
              className="text-white placeholder:text-white"
              type="text"
              id="text"
              placeholder="Search games..."
            />
          </form>
        </div>

        <div className="mx-5">
          <img src="/bell.svg" alt="bell" className="w-auto h-10" />
        </div>

        <div>
          <img src="/cart.svg" alt="cart" className="w-auto h-10" />
        </div>
      </section>
    </>
  );
}

export default Navbar;