import React from "react";
import { FaPen, FaSlash } from "react-icons/fa";
import { CiText } from "react-icons/ci";
import { RiRectangleLine } from "react-icons/ri";
import { IoEllipseOutline } from "react-icons/io5";
import { PiSelection } from "react-icons/pi";
import { LuEraser } from "react-icons/lu";
import { GiLaserBlast } from "react-icons/gi";
import { TbHandClick } from "react-icons/tb";

function Tools({
  currentTool,
  onClick,
  currentColor,
  onColorChange,
  brushSize,
  onBrushSizeChange,
}) {
  const tools = [
    { name: "pen", tool: FaPen, type: 1 },
    { name: "text", tool: CiText, type: 2 },
    { name: "line", tool: FaSlash, type: 4 },
    { name: "rect", tool: RiRectangleLine, type: 8 },
    { name: "ellipse", tool: IoEllipseOutline, type: 16 },
    { name: "select", tool: PiSelection, type: 32 },
    { name: "eraser", tool: LuEraser, type: 64 },
    { name: "laser", tool: GiLaserBlast, type: 128 },
    { name: "click", tool: TbHandClick, type: 256 },
  ];

  const colors = [
    "#FFD700",
    "#FF0000",
    "#00FF00",
    "#1E90FF",
    "#FF69B4",
    "#FFA500",
    "#800080",
    "#000000",
    "#FFFFFF",
  ];

  const showColorPicker = ["pen", "line", "rect", "ellipse", "text"].includes(
    currentTool
  );

  return (
    <div className="w-24 h-full bg-gray-900 flex flex-col items-center py-4 gap-4 border-l border-gray-800 overflow-y-auto">
      {tools.map((tool, index) => (
        <div
          key={index}
          onClick={() => onClick(tool)}
          title={tool.name}
          className={`p-3 rounded-xl cursor-pointer transition-all duration-200 ease-in-out shadow-xl ${
            currentTool === tool.name ? "bg-blue-600" : "bg-gray-800"
          }`}
        >
          <tool.tool className="w-6 h-6 text-white" />
        </div>
      ))}

      {showColorPicker && (
        <>
          <div className="w-10 border-t border-gray-700 my-1" />

          <div className="grid grid-cols-2 gap-2 px-1">
            {colors.map((color, index) => (
              <div
                key={index}
                onClick={() => onColorChange(color)}
                className={`w-6 h-6 rounded-full cursor-pointer border-2 transition-all duration-150 ${
                  currentColor === color
                    ? "border-blue-500 scale-110"
                    : "border-gray-600"
                }`}
                style={{ backgroundColor: color }}
                title={color}
              />
            ))}
          </div>

          <div className="w-10 border-t border-gray-700 my-1" />

          <div className="flex flex-col items-center gap-1 px-1">
            <span className="text-[10px] text-gray-400">Size</span>
            <input
              type="range"
              min="2"
              max="40"
              value={brushSize}
              onChange={(e) => onBrushSizeChange(Number(e.target.value))}
              className="w-16 accent-blue-500"
              style={{ writingMode: "vertical-lr", height: "80px" }}
            />
            <span className="text-[10px] text-gray-400">{brushSize}px</span>
          </div>
        </>
      )}
    </div>
  );
}

export default Tools;