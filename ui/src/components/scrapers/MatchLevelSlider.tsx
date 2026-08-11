import { useRef } from "react";

const marks = [0, 20, 40, 60, 80, 100];

interface MatchLevelSliderProps {
  value: number;
  onChange: (value: number) => void;
}

const MatchLevelSlider: React.FC<MatchLevelSliderProps> = ({ value, onChange }) => {
  const sliderRef = useRef<HTMLDivElement>(null);

  const updateValue = (clientX: number) => {
    if (!sliderRef.current) return;

    const rect = sliderRef.current.getBoundingClientRect();
    const percentage = ((clientX - rect.left) / rect.width) * 100;
    const stepped = Math.round(Math.min(Math.max(percentage, 0), 100) / 20) * 20;

    onChange(stepped);
  };

  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement, MouseEvent>) => {
    updateValue(e.clientX);

    const handleMove = (moveEvent: MouseEvent) => {
      updateValue(moveEvent.clientX);
    };

    const handleUp = () => {
      window.removeEventListener("mousemove", handleMove);
      window.removeEventListener("mouseup", handleUp);
    };

    window.addEventListener("mousemove", handleMove);
    window.addEventListener("mouseup", handleUp);
  };

  return (
    <div className="w-full flex flex-col gap-3">
      {/* HEADER */}
      <div className="flex justify-between items-end">
        <h2 className="">
          Nivel de Match
        </h2>

        <div className="flex justify-between w-[85%] text-xs text-[#727272] -mb-2">
          <span>(aprox. 100,000)</span>
          <span>(aprox. 1,000)</span>
        </div>
      </div>

      {/* SLIDER */}
      <div className="relative">
        <div
          ref={sliderRef}
          onMouseDown={handleMouseDown}
          className="relative h-6 flex items-center cursor-pointer"
        >
          {/* LINEA GRIS */}
          <div className="absolute w-full h-[5px] bg-[#EDFEFF] rounded-full" />

          {/* LINEA ACTIVA */}
          <div
            className="absolute h-[5px] bg-[#00C5D0] rounded-full"
            style={{ width: `${value}%` }}
          />

          {/* MARKS */}
          <div className="absolute w-full flex justify-between">
            {marks.map((mark) => (
              <div
                key={mark}
                className={`size-2 h-1 w-1  border transition-all duration-200 ${
                  value >= mark
                    ? "bg-[#00C5D0] border-[#00C5D0]"
                    : "bg-[#00C5D0] border-[#CFCFCF]"
                }`}
              />
            ))}
          </div>
          <div
            className="absolute h-[16px] w-[34px] rounded-full bg-[linear-gradient(180deg,_#00C5D0_36.06%,_#00646A_100%)] -translate-x-1/2"
            style={{ left: `${value}%` }}
          />
        </div>
      </div>
      <div className="flex justify-between text-xs text-[#727272]">
        {marks.map((mark) => (
          <span key={mark}>{mark}%</span>
        ))}
      </div>
      <div className="flex justify-between text-xs text-[#727272]">
        <span>Más prospectos, menos focalizados.</span>
        <span>Menos prospectos, más focalizados.</span>
      </div>
    </div>
  );
};

export default MatchLevelSlider;
