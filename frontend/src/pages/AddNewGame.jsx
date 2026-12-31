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
    </section>
  );
}
