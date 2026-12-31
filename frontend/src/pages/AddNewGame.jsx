export default function AddNewGame() {
  return (
    <section className="flex flex-col gap-5 bg-bg-primary">
      <div className="flex flex-row justify-between p-5">
        <div className="flex flex-col gap-2">
          <p className="l_title text-start">Add new game</p>
          <p className="s_body">
            All fields marked * are required. Games are stored locally.
          </p>
        </div>
        <button className="bg-controls-bg p-2 rounded-xl text-white w-25 ">
          Close
        </button>
      </div>

      <section className="flex flex-row">
        <div className="flex flex-col gap-2">
          <p className="l_title text-white">Game information</p>
          <div className="flex flex-col gap-1">
            <p className="m_body text-white place-self-start">Game title *</p>
            <form
              className="flex flex-row gap-2 w-auto ml-2 bg-controls-bg rounded-full"
              onSubmit={(event) => event.preventDefault()}
            >
              <input
                className="text-white placeholder:text-white px-5 py-2"
                type="text"
                id="gameTitle"
                placeholder="Enter title"
              />
            </form>
          </div>

          <div className="flex flex-col gap-1">
            <p className="m_body text-white place-self-start">Description *</p>
            <form
              className="flex flex-row gap-2 w-auto ml-2 bg-controls-bg rounded-full"
              onSubmit={(event) => event.preventDefault()}
            >
              <input
                className="text-white placeholder:text-white mx-15 my-10"
                type="text"
                id="gameDescription"
                placeholder="Enter description"
              />
            </form>
          </div>
        </div>
      </section>
    </section>
  );
}
