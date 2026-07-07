import React, { useEffect, useState, useRef } from "react";
import { ZegoSuperBoardManager } from "zego-superboard-web";
import { ZegoExpressEngine } from "zego-express-engine-webrtc";
import Tools from "./Tools";

function App() {
  const appID = 859063291;
  const userID = "uttam";
  const userName = "uttam";
  const token =
    "04AAAAAGpNPjMADPYCZORorTnPww4V3gCuVF4gxTCG8lvimaYdyGwNNhq3Er5qCtR7AE+aoerot+c3XuEzeVZ4hstLRwjHrK1yGOEjPr1Dwl5m4R43BcXT5fpaSzMWA6qP042sLvbrNuBgTUfZ3aq4DWksOzFdNs2LSV68peIcyr8yhqFRXCGn5SYGYw7xCqfUqof3Zafc5E3JgyZOpXd/Y3/fUAr6jwBHk8+WBziNBUwJC6RWvUedF0rb+HQUM1S/epyvmuz2AQ==";
  const server = "wss://webliveroom859063291-api.coolzcloud.com/ws";
  const roomId = "5642-test2";

  const [currentTool, setCurrentTool] = useState("pen");
  const [currentColor, setCurrentColor] = useState("#FFD700");
  const [brushSize, setBrushSize] = useState(10);
  const [theme, setTheme] = useState("whiteboard"); // 'whiteboard' | 'greenboard' | 'blackboard'
  const [pageInfo, setPageInfo] = useState({ current: 1, total: 1 });

  const zgRef = useRef(null);
  const boardRef = useRef(null); // ZegoSuperBoardManager
  const subViewRef = useRef(null); // ZegoSuperBoardSubView (undo/redo/clear/paging)
  const initialized = useRef(false);

  const refreshPageInfo = () => {
    const sv = subViewRef.current;
    if (!sv) return;
    setPageInfo({ current: sv.getCurrentPage(), total: sv.getPageCount() });
  };

  const initBoard = async () => {
    if (initialized.current) return;
    initialized.current = true;

    try {
      const zg = new ZegoExpressEngine(appID, server);
      zgRef.current = zg;

      const zegoSuperBoard = ZegoSuperBoardManager.getInstance();
      boardRef.current = zegoSuperBoard;

      // 1. Init SuperBoard SDK FIRST
      await zegoSuperBoard.init(zg, {
        parentDomID: "parentDomID",
        appID,
        userID,
        token,
      });

      // 2. THEN log into the room
      const loginResult = await zg.loginRoom(
        roomId,
        token,
        { userID, userName },
        { userUpdate: true }
      );

      if (!loginResult) {
        console.error("❌ Failed to log into room");
        return;
      }

      // 3. Find existing board in this room, or create a new one
      const existingList = await zegoSuperBoard.querySuperBoardSubViewList();

      let uniqueID;
      if (existingList && existingList.length > 0) {
        uniqueID = existingList[0].uniqueID;
      } else {
        const model = await zegoSuperBoard.createWhiteboardView({
          name: "Classroom Board",
          perPageWidth: 1600,
          perPageHeight: 900,
          pageCount: 5,
        });
        uniqueID = model.uniqueID;
      }

      // 4. Mount it into #parentDomID
      const superBoardView = zegoSuperBoard.getSuperBoardView();
      await superBoardView.switchSuperBoardSubView(uniqueID);

      const subView = superBoardView.getCurrentSuperBoardSubView();
      subViewRef.current = subView;

      zegoSuperBoard.setToolType(1); // pen
      zegoSuperBoard.setBrushColor(currentColor);
      zegoSuperBoard.setBrushSize(brushSize);
      zegoSuperBoard.setWhiteboardBackgroundColor("#FFFFFF");

      setCurrentTool("pen");
      refreshPageInfo();

      console.log("✅ Classroom board ready");
    } catch (err) {
      console.error("❌ Init error:", err);
    }
  };

  useEffect(() => {
    initBoard();

    const handleUnload = () => {
      zgRef.current?.logoutRoom(roomId);
    };
    window.addEventListener("beforeunload", handleUnload);

    return () => {
      window.removeEventListener("beforeunload", handleUnload);
    };
  }, []);

  const handleToolChange = (tool) => {
    if (!boardRef.current) return;
    boardRef.current.setToolType(tool.type);
    setCurrentTool(tool.name);
  };

  const handleColorChange = (color) => {
    if (!boardRef.current) return;
    boardRef.current.setBrushColor(color);
    setCurrentColor(color);
  };

  const handleBrushSizeChange = (size) => {
    if (!boardRef.current) return;
    boardRef.current.setBrushSize(size);
    setBrushSize(size);
  };

  const handleUndo = () => subViewRef.current?.undo();
  const handleRedo = () => subViewRef.current?.redo();
  const handleClearPage = () => subViewRef.current?.clearCurrentPage();

  const handlePrevPage = async () => {
    await subViewRef.current?.flipToPrePage();
    refreshPageInfo();
  };

  const handleNextPage = async () => {
    await subViewRef.current?.flipToNextPage();
    refreshPageInfo();
  };

  const handleThemeChange = (nextTheme) => {
    if (!boardRef.current) return;
    const colors = {
      whiteboard: "#FFFFFF",
      greenboard: "#134E2C",
      blackboard: "#1A1A1A",
    };
    boardRef.current.setWhiteboardBackgroundColor(colors[nextTheme]);
    setTheme(nextTheme);
  };

  return (
    <div className="h-[100vh] w-full flex flex-col bg-gray-950">
      {/* Header */}
      <div className="h-14 flex items-center justify-between px-5 bg-gray-900 border-b border-gray-800 text-white">
        <div className="flex items-center gap-3">
          <span className="text-lg font-semibold tracking-wide">
            📘 Classroom Board
          </span>
          <span className="text-xs text-gray-400">Room: {roomId}</span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleUndo}
            className="px-3 py-1.5 rounded-lg bg-gray-800 hover:bg-gray-700 text-sm"
          >
            ↺ Undo
          </button>
          <button
            onClick={handleRedo}
            className="px-3 py-1.5 rounded-lg bg-gray-800 hover:bg-gray-700 text-sm"
          >
            ↻ Redo
          </button>
          <button
            onClick={handleClearPage}
            className="px-3 py-1.5 rounded-lg bg-red-700 hover:bg-red-600 text-sm"
          >
            🗑 Clear
          </button>

          <div className="w-px h-6 bg-gray-700 mx-1" />

          <button
            onClick={handlePrevPage}
            className="px-3 py-1.5 rounded-lg bg-gray-800 hover:bg-gray-700 text-sm"
          >
            ◀
          </button>
          <span className="text-sm text-gray-300">
            Page {pageInfo.current} / {pageInfo.total}
          </span>
          <button
            onClick={handleNextPage}
            className="px-3 py-1.5 rounded-lg bg-gray-800 hover:bg-gray-700 text-sm"
          >
            ▶
          </button>

          <div className="w-px h-6 bg-gray-700 mx-1" />

          {["whiteboard", "greenboard", "blackboard"].map((t) => (
            <button
              key={t}
              onClick={() => handleThemeChange(t)}
              className={`px-3 py-1.5 rounded-lg text-sm capitalize ${
                theme === t ? "bg-blue-600" : "bg-gray-800 hover:bg-gray-700"
              }`}
            >
              {t.replace("board", "")}
            </button>
          ))}
        </div>
      </div>

      {/* Board + sidebar */}
      <div className="flex-1 flex overflow-hidden">
        <div id="parentDomID" className="flex-1 h-full" />
        <Tools
          currentTool={currentTool}
          onClick={handleToolChange}
          currentColor={currentColor}
          onColorChange={handleColorChange}
          brushSize={brushSize}
          onBrushSizeChange={handleBrushSizeChange}
        />
      </div>
    </div>
  );
}

export default App;