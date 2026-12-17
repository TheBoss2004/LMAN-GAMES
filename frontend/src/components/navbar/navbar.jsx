import "../../lman.css";

function Navbar() {
  return (
    <>
      <section className="flex flex-row justify-between w-full px-5 bg-nav-bg py-3">
        <div className="place-self-start flex flex-row gap-2 w-full place-items-center">
          <img src="/lman_logo.svg" alt="LMAN GAMES Logo" className="h-10" />

          <p className="l_header font-weight- text-white">LMAN GAMES</p>
        </div>

        <div className="flex flex-row place-self-end gap-4 w-auto mx-5 my-auto">
          <p className="text-white hover:text-brand-primary cursor-pointer">
            Home
          </p>
          <p className="text-white hover:text-brand-primary cursor-pointer">
            Games
          </p>
          <p className="text-white hover:text-brand-primary cursor-pointer">
            Profile
          </p>
        </div>

        <div className="flex flex-row gap-4 w-auto bg-controls-bg rounded-full">
          <form className="flex flex-row gap-2 w-auto ml-2">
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
