import { useState, useEffect, useMemo } from "react";

// ---- Types ----
interface Contract {
  id: string;
  monsterName: string;
  monsterType: "beast" | "specter" | "cursed" | "draconid" | "insectoid";
  location: string;
  region: "velen" | "novigrad" | "skellige" | "toussaint" | "kaer_morhen";
  reward: number;
  difficulty: "easy" | "medium" | "hard" | "deadly";
  description: string;
  datePosted: string;
  postedBy: string;
}

type SortField = "reward" | "difficulty" | "datePosted";
type SortDirection = "asc" | "desc";

// ---- Mock data ----
const MOCK_CONTRACTS: Contract[] = [
  {
    id: "1",
    monsterName: "Noonwraith of White Orchard",
    monsterType: "specter",
    location: "Abandoned Well",
    region: "velen",
    reward: 250,
    difficulty: "medium",
    description: "A noonwraith haunts the old well. Villagers dare not fetch water.",
    datePosted: "2024-03-15",
    postedBy: "Village Elder",
  },
  {
    id: "2",
    monsterName: "Griffin of Oxenfurt",
    monsterType: "draconid",
    location: "Oxenfurt Outskirts",
    region: "novigrad",
    reward: 500,
    difficulty: "hard",
    description: "A royal griffin nests on the tower. Trade caravans refuse to pass.",
    datePosted: "2024-03-18",
    postedBy: "Merchant Guild",
  },
  {
    id: "3",
    monsterName: "Endrega Nest",
    monsterType: "insectoid",
    location: "Forest Path",
    region: "velen",
    reward: 150,
    difficulty: "easy",
    description: "Endrega workers block the main road. Clear the nest.",
    datePosted: "2024-03-20",
    postedBy: "Road Warden",
  },
  {
    id: "4",
    monsterName: "Striga of Vizima",
    monsterType: "cursed",
    location: "Old Castle Ruins",
    region: "velen",
    reward: 800,
    difficulty: "deadly",
    description: "A striga prowls the castle at night. The king's daughter was cursed years ago.",
    datePosted: "2024-03-10",
    postedBy: "King Foltest",
  },
  {
    id: "5",
    monsterName: "Berserker of Undvik",
    monsterType: "cursed",
    location: "Clan Tordarroch Forge",
    region: "skellige",
    reward: 600,
    difficulty: "hard",
    description: "Cursed warriors guard the old forge. We need it reclaimed.",
    datePosted: "2024-03-22",
    postedBy: "Clan an Craite",
  },
  {
    id: "6",
    monsterName: "Shaelmaar",
    monsterType: "draconid",
    location: "Tourney Grounds",
    region: "toussaint",
    reward: 400,
    difficulty: "medium",
    description: "A blind beast has escaped the arena. It's terrorizing the vineyards.",
    datePosted: "2024-03-25",
    postedBy: "Duchess Anna Henrietta",
  },
  {
    id: "7",
    monsterName: "Wolves of Kaer Morhen",
    monsterType: "beast",
    location: "Mountain Pass",
    region: "kaer_morhen",
    reward: 100,
    difficulty: "easy",
    description: "A pack of wolves threatens travelers on the mountain pass.",
    datePosted: "2024-03-26",
    postedBy: "Vesemir",
  },
  {
    id: "8",
    monsterName: "Wraith of Fyke Isle",
    monsterType: "specter",
    location: "Fyke Isle Tower",
    region: "velen",
    reward: 350,
    difficulty: "medium",
    description: "Restless spirits torment the isle. A curse binds them to the tower.",
    datePosted: "2024-03-12",
    postedBy: "Keira Metz",
  },
];

const DIFFICULTY_ORDER = { easy: 1, medium: 2, hard: 3, deadly: 4 };

const REGION_LABELS: Record<string, string> = {
  velen: "Velen",
  novigrad: "Novigrad",
  skellige: "Skellige",
  toussaint: "Toussaint",
  kaer_morhen: "Kaer Morhen",
};

const MONSTER_TYPE_LABELS: Record<string, string> = {
  beast: "Beast",
  specter: "Specter",
  cursed: "Cursed One",
  draconid: "Draconid",
  insectoid: "Insectoid",
};

const DIFFICULTY_COLORS: Record<string, string> = {
  easy: "#8bc34a",
  medium: "#ffc107",
  hard: "#ff9800",
  deadly: "#f44336",
};

// ---- The Monolith ----
export const WitcherContractBoard = () => {
  const [contracts, setContracts] = useState<Contract[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedRegion, setSelectedRegion] = useState<string>("all");
  const [selectedMonsterTypes, setSelectedMonsterTypes] = useState<string[]>([]);
  const [selectedDifficulties, setSelectedDifficulties] = useState<string[]>([]);
  const [minReward, setMinReward] = useState(0);
  const [maxReward, setMaxReward] = useState(1000);
  const [sortField, setSortField] = useState<SortField>("datePosted");
  const [sortDirection, setSortDirection] = useState<SortDirection>("desc");
  const [acceptedContracts, setAcceptedContracts] = useState<Contract[]>([]);
  const [confirmingContractId, setConfirmingContractId] = useState<string | null>(null);
  const [isFilterPanelCollapsed, setIsFilterPanelCollapsed] = useState(false);
  const [isMonsterTypeFilterCollapsed, setIsMonsterTypeFilterCollapsed] = useState(false);
  const [isDifficultyFilterCollapsed, setIsDifficultyFilterCollapsed] = useState(false);
  const [isRewardFilterCollapsed, setIsRewardFilterCollapsed] = useState(false);

  useEffect(() => {
    const fetchContracts = async () => {
      try {
        setIsLoading(true);
        // Simulate API call
        await new Promise((resolve) => setTimeout(resolve, 500));
        setContracts(MOCK_CONTRACTS);
      } catch (err) {
        setError("Failed to load contracts. The notice board may be damaged.");
      } finally {
        setIsLoading(false);
      }
    };
    fetchContracts();
  }, []);

  const handleToggleMonsterType = (type: string) => {
    setSelectedMonsterTypes((prev) =>
      prev.includes(type) ? prev.filter((t) => t !== type) : [...prev, type]
    );
  };

  const handleToggleDifficulty = (difficulty: string) => {
    setSelectedDifficulties((prev) =>
      prev.includes(difficulty)
        ? prev.filter((d) => d !== difficulty)
        : [...prev, difficulty]
    );
  };

  const handleAcceptContract = (contract: Contract) => {
    setAcceptedContracts((prev) => [...prev, contract]);
    setConfirmingContractId(null);
  };

  const handleAbandonContract = (contractId: string) => {
    setAcceptedContracts((prev) => prev.filter((c) => c.id !== contractId));
  };

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortField(field);
      setSortDirection("desc");
    }
  };

  const filteredAndSortedContracts = useMemo(() => {
    let result = contracts.filter((contract) => {
      if (
        searchQuery &&
        !contract.monsterName.toLowerCase().includes(searchQuery.toLowerCase()) &&
        !contract.location.toLowerCase().includes(searchQuery.toLowerCase())
      ) {
        return false;
      }
      if (selectedRegion !== "all" && contract.region !== selectedRegion) {
        return false;
      }
      if (
        selectedMonsterTypes.length > 0 &&
        !selectedMonsterTypes.includes(contract.monsterType)
      ) {
        return false;
      }
      if (
        selectedDifficulties.length > 0 &&
        !selectedDifficulties.includes(contract.difficulty)
      ) {
        return false;
      }
      if (contract.reward < minReward || contract.reward > maxReward) {
        return false;
      }
      return true;
    });

    result.sort((a, b) => {
      let comparison = 0;
      if (sortField === "reward") {
        comparison = a.reward - b.reward;
      } else if (sortField === "difficulty") {
        comparison =
          DIFFICULTY_ORDER[a.difficulty] - DIFFICULTY_ORDER[b.difficulty];
      } else if (sortField === "datePosted") {
        comparison =
          new Date(a.datePosted).getTime() - new Date(b.datePosted).getTime();
      }
      return sortDirection === "asc" ? comparison : -comparison;
    });

    return result;
  }, [
    contracts,
    searchQuery,
    selectedRegion,
    selectedMonsterTypes,
    selectedDifficulties,
    minReward,
    maxReward,
    sortField,
    sortDirection,
  ]);

  const totalAcceptedReward = acceptedContracts.reduce(
    (sum, c) => sum + c.reward,
    0
  );

  if (isLoading) {
    return (
      <div className="text-center p-[60px] text-[#ccc]">
        <p className="text-2xl">Checking the notice board...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center p-[60px] text-[#f44336]">
        <p className="text-lg">{error}</p>
        <button onClick={() => window.location.reload()}>Try again</button>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen bg-[#1a1a2e] text-[#e0e0e0]">
      {/* ---- HEADER ---- */}
      <header className="bg-[#0d1208] px-6 py-4 flex items-center justify-between border-b-2 border-[#c8a84e]">
        <h1 className="m-0 text-[#c8a84e] text-2xl">Witcher Contract Board</h1>
        <div className="flex gap-4 items-center">
          <input
            type="text"
            placeholder="Search contracts..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="px-4 py-2 rounded border border-[#c8a84e] bg-[#1a1a2e] text-[#e0e0e0] w-[250px]"
          />
          <select
            value={selectedRegion}
            onChange={(e) => setSelectedRegion(e.target.value)}
            className="px-3 py-2 rounded border border-[#c8a84e] bg-[#1a1a2e] text-[#e0e0e0]"
          >
            <option value="all">All Regions</option>
            {Object.entries(REGION_LABELS).map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
        </div>
      </header>

      {/* ---- MAIN CONTENT ---- */}
      <div className="flex flex-1">

        {/* ---- FILTER PANEL ---- */}
        <aside
          className={`bg-[#0d1208] border-r border-[#333] transition-[width] duration-200 overflow-hidden ${
            isFilterPanelCollapsed ? "w-[40px] px-2 py-4" : "w-[260px] p-4"
          }`}
        >
          <div
            onClick={() => setIsFilterPanelCollapsed(!isFilterPanelCollapsed)}
            className="cursor-pointer text-[#c8a84e] font-bold mb-4"
          >
            {isFilterPanelCollapsed ? ">" : "Filters \u25BE"}
          </div>
          {!isFilterPanelCollapsed && (
            <>
              {/* Monster Type Filter */}
              <div className="mb-5">
                <div
                  onClick={() => setIsMonsterTypeFilterCollapsed(!isMonsterTypeFilterCollapsed)}
                  className="cursor-pointer text-[#c8a84e] text-[0.9em] font-bold mb-2"
                >
                  Monster Type {isMonsterTypeFilterCollapsed ? "\u25B8" : "\u25BE"}
                </div>
                {!isMonsterTypeFilterCollapsed && (
                  <div className="flex flex-col gap-1.5">
                    {Object.entries(MONSTER_TYPE_LABELS).map(([value, label]) => (
                      <label key={value} className="text-[0.85em] cursor-pointer flex items-center gap-1.5">
                        <input
                          type="checkbox"
                          checked={selectedMonsterTypes.includes(value)}
                          onChange={() => handleToggleMonsterType(value)}
                        />
                        {label}
                      </label>
                    ))}
                  </div>
                )}
              </div>

              {/* Difficulty Filter */}
              <div className="mb-5">
                <div
                  onClick={() => setIsDifficultyFilterCollapsed(!isDifficultyFilterCollapsed)}
                  className="cursor-pointer text-[#c8a84e] text-[0.9em] font-bold mb-2"
                >
                  Difficulty {isDifficultyFilterCollapsed ? "\u25B8" : "\u25BE"}
                </div>
                {!isDifficultyFilterCollapsed && (
                  <div className="flex flex-col gap-1.5">
                    {Object.entries(DIFFICULTY_ORDER).map(([difficulty]) => (
                      <label key={difficulty} className="text-[0.85em] cursor-pointer flex items-center gap-1.5">
                        <input
                          type="checkbox"
                          checked={selectedDifficulties.includes(difficulty)}
                          onChange={() => handleToggleDifficulty(difficulty)}
                        />
                        <span style={{ color: DIFFICULTY_COLORS[difficulty] }}>
                          {difficulty.charAt(0).toUpperCase() + difficulty.slice(1)}
                        </span>
                      </label>
                    ))}
                  </div>
                )}
              </div>

              {/* Reward Range Filter */}
              <div className="mb-5">
                <div
                  onClick={() => setIsRewardFilterCollapsed(!isRewardFilterCollapsed)}
                  className="cursor-pointer text-[#c8a84e] text-[0.9em] font-bold mb-2"
                >
                  Reward Range {isRewardFilterCollapsed ? "\u25B8" : "\u25BE"}
                </div>
                {!isRewardFilterCollapsed && (
                  <div className="flex flex-col gap-2">
                    <label className="text-[0.85em]">
                      Min: {minReward} crowns
                      <input
                        type="range"
                        min="0"
                        max="1000"
                        value={minReward}
                        onChange={(e) => setMinReward(Number(e.target.value))}
                        className="w-full"
                      />
                    </label>
                    <label className="text-[0.85em]">
                      Max: {maxReward} crowns
                      <input
                        type="range"
                        min="0"
                        max="1000"
                        value={maxReward}
                        onChange={(e) => setMaxReward(Number(e.target.value))}
                        className="w-full"
                      />
                    </label>
                  </div>
                )}
              </div>

            </>
          )}
        </aside>

        {/* ---- CONTRACT LIST ---- */}
        <main className="flex-1 p-6">
          {/* Sorting Controls */}
          <div className="flex gap-3 mb-5 items-center">
            <span className="text-[#aaa] text-[0.9em]">Sort by:</span>
            {(["reward", "difficulty", "datePosted"] as SortField[]).map((field) => (
              <button
                key={field}
                onClick={() => handleSort(field)}
                className={`px-3.5 py-1.5 rounded border cursor-pointer text-[0.85em] ${
                  sortField === field
                    ? "border-[#c8a84e] bg-[rgba(200,168,78,0.15)] text-[#c8a84e]"
                    : "border-[#555] bg-transparent text-[#aaa]"
                }`}
              >
                {field === "datePosted" ? "Date" : field.charAt(0).toUpperCase() + field.slice(1)}
                {sortField === field && (sortDirection === "asc" ? " \u2191" : " \u2193")}
              </button>
            ))}
            <span className="ml-auto text-[#aaa] text-[0.85em]">
              {filteredAndSortedContracts.length} contract{filteredAndSortedContracts.length !== 1 ? "s" : ""} found
            </span>
          </div>

          {/* Contract Cards */}
          {filteredAndSortedContracts.length === 0 ? (
            <div className="text-center p-10 text-[#aaa]">
              <p className="text-[1.1em]">No contracts match your criteria.</p>
              <p className="text-[0.85em]">Try adjusting your filters, Witcher.</p>
            </div>
          ) : (
            <div className="grid grid-cols-[repeat(auto-fill,minmax(320px,1fr))] gap-4">
              {filteredAndSortedContracts.map((contract) => {
                const isAccepted = acceptedContracts.some((c) => c.id === contract.id);
                const isConfirming = confirmingContractId === contract.id;
                return (
                  <div
                    key={contract.id}
                    className={`bg-[#0d1208] rounded-lg p-5 border ${
                      isAccepted ? "border-[#c8a84e] opacity-70" : "border-[#333]"
                    }`}
                  >
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="m-0 text-[#c8a84e] text-[1em]">{contract.monsterName}</h3>
                      <span
                        className="text-xs px-2 py-0.5 rounded font-bold"
                        style={{
                          background: DIFFICULTY_COLORS[contract.difficulty] + "22",
                          color: DIFFICULTY_COLORS[contract.difficulty],
                        }}
                      >
                        {contract.difficulty.toUpperCase()}
                      </span>
                    </div>
                    <p className="text-[0.8em] text-[#aaa] my-1">
                      {MONSTER_TYPE_LABELS[contract.monsterType]} — {contract.location}, {REGION_LABELS[contract.region]}
                    </p>
                    <p className="text-[0.85em] text-[#ccc] my-2">{contract.description}</p>
                    <div className="flex justify-between items-center mt-3">
                      <span className="text-[#c8a84e] font-bold">{contract.reward} crowns</span>
                      <span className="text-xs text-[#777]">Posted by {contract.postedBy}</span>
                    </div>
                    <div className="mt-3">
                      {isAccepted ? (
                        <span className="text-[#c8a84e] text-[0.85em] italic">Contract accepted</span>
                      ) : isConfirming ? (
                        <div className="flex gap-2 items-center">
                          <span className="text-[0.85em] text-[#ccc]">Accept this contract?</span>
                          <button
                            onClick={() => handleAcceptContract(contract)}
                            className="px-3 py-1 rounded border border-[#8bc34a] bg-[rgba(139,195,74,0.15)] text-[#8bc34a] cursor-pointer text-[0.8em]"
                          >
                            Yes
                          </button>
                          <button
                            onClick={() => setConfirmingContractId(null)}
                            className="px-3 py-1 rounded border border-[#f44336] bg-[rgba(244,67,54,0.15)] text-[#f44336] cursor-pointer text-[0.8em]"
                          >
                            No
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => setConfirmingContractId(contract.id)}
                          className="px-4 py-1.5 rounded border border-[#c8a84e] bg-[rgba(200,168,78,0.15)] text-[#c8a84e] cursor-pointer text-[0.85em] w-full"
                        >
                          Accept Contract
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </main>

        {/* ---- ACCEPTED CONTRACTS SIDEBAR ---- */}
        <aside className="w-[280px] bg-[#0d1208] border-l border-[#333] p-4">
          <h2 className="text-[#c8a84e] text-[1.1em] mt-0 mb-4">
            Accepted Contracts ({acceptedContracts.length})
          </h2>
          {acceptedContracts.length === 0 ? (
            <p className="text-[#777] text-[0.85em] italic">
              No contracts accepted yet. Check the board, Witcher.
            </p>
          ) : (
            <>
              <div className="flex flex-col gap-3">
                {acceptedContracts.map((contract) => (
                  <div
                    key={contract.id}
                    className="bg-[rgba(200,168,78,0.08)] border border-[rgba(200,168,78,0.2)] rounded-md p-3"
                  >
                    <div className="flex justify-between items-start">
                      <span className="text-[#c8a84e] text-[0.85em] font-bold">{contract.monsterName}</span>
                      <button
                        onClick={() => handleAbandonContract(contract.id)}
                        className="bg-transparent border-none text-[#f44336] cursor-pointer text-[0.8em] p-0"
                        title="Abandon contract"
                      >
                        ✕
                      </button>
                    </div>
                    <p className="mt-1 mb-0 text-xs text-[#aaa]">
                      {REGION_LABELS[contract.region]} — {contract.reward} crowns
                    </p>
                  </div>
                ))}
              </div>
              <div className="mt-4 pt-3 border-t border-[#333]">
                <div className="flex justify-between text-[#c8a84e] font-bold text-[0.9em]">
                  <span>Total reward:</span>
                  <span>{totalAcceptedReward} crowns</span>
                </div>
              </div>
            </>
          )}
        </aside>
      </div>
    </div>
  );
};
