import addPeople from "../../../public/assets/icons/ItemsDashboard/addPeople.png"
import { Link } from "react-router-dom";

interface Role {
  id: string;
  title: string;
}

const RolesCard: React.FC<{ roles: Role[] }> = ({ roles }) => (
  <div className="bg-white rounded-[35px] md:p-6 p-4 flex flex-col shadow-[0px_4px_10px_0px_#00000040] h-[158px] w-[176px] md:w-auto md:h-auto">
    <div className="flex justify-between items-center md:border-b border-[#F0F0F0] md:pb-3">
      <h1 className="text-brand-textPrimary font-bold text-sm md:text-base">Mis Roles / Contexto AI</h1>
      {roles.length >= 3 && (
        <Link to="/profiles" className="text-[#00C5D0] text-sm">
          Ver todas
        </Link>
      )}
    </div>

    {roles.length === 0 ? (
      <div className="flex flex-col items-center justify-center h-full">
        <img src={addPeople} alt="" />
        <p className="text-[#727272]">Aun no tienes roles cargados.</p>
        <Link to="/profiles" className="text-blue-900 font-bold cursor-pointer hover:underline">
          Agregar tu primer rol.
        </Link>
      </div>
    ) : (
      <div className="flex flex-col gap-1 md:gap-4 md:mt-5 mt-1">
        {roles.slice(0, 3).map((role) => (
          <div key={role.id} className="bg-[#F5F5F5] rounded-3xl h-[26px] md:h-[75px] md:px-4 px-2 flex items-center text-xs md:text-lg hover:bg-gray-200/60">
            {role.title}
          </div>
        ))}
      </div>
    )}
  </div>
);

export default RolesCard