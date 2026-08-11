import foco from "../../../public/assets/icons/ItemsDashboard/foco.png";

const GandiInsightCard = () => {
  return (
    <div className="md:hidden bg-brand-textPrimary w-[367px] rounded-[35px] p-6 flex flex-col bg-[radial-gradient(circle_at_top_left,_#5B8AE9,_#1E3A8A_40%)]">
      <div className="flex flex-col">
        <div className="flex justify-between items-start gap-3">
          <div className="flex items-center justify-center gap-2">
            <span className="bg-white p-2 rounded-full shadow-[-2px_10px_40px_#5B8AE9]">
              <img src={foco} alt="" />
            </span>
            <h1 className="text-white font-bold text-sm">
              GANDI
              <br />
              Insigth
            </h1>
          </div>
          <span className="text-2xl font-bold text-brand-textSecondary">+</span>
        </div>
        <p className="text-white font-bold mt-4">
          Basado en tus habilidades, notamos hoy una alta demanda de roles con
          UI en LinkedIn. ¿Quieres que iniciemos una búsqueda al respecto?
        </p>
      </div>
    </div>
  );
};

export default GandiInsightCard;
