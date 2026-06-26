import React from "react";
import { ToggleButton, ToggleButtonGroup, Box } from "@mui/material";
import WorkIcon from "@mui/icons-material/Work";
import EventIcon from "@mui/icons-material/Event";
import AssessmentIcon from "@mui/icons-material/Assessment";
import AllInboxIcon from "@mui/icons-material/AllInbox";
import { FilterType } from "../types";
import { createLogger } from "../middleware/logger";

const log = createLogger("FilterBar");

interface Props {
  value: FilterType;
  onChange: (type: FilterType) => void;
}

const FILTERS: { value: FilterType; label: string; icon: React.ReactNode }[] = [
  { value: "All", label: "All", icon: <AllInboxIcon fontSize="small" /> },
  { value: "Placement", label: "Placement", icon: <WorkIcon fontSize="small" /> },
  { value: "Event", label: "Event", icon: <EventIcon fontSize="small" /> },
  { value: "Result", label: "Result", icon: <AssessmentIcon fontSize="small" /> },
];

const FilterBar: React.FC<Props> = ({ value, onChange }) => {
  const handleChange = (
    _: React.MouseEvent<HTMLElement>,
    newVal: FilterType | null
  ) => {
    if (!newVal) return; // prevent deselection
    log.debug("Filter changed", { from: value, to: newVal });
    onChange(newVal);
  };

  return (
    <Box mb={2}>
      <ToggleButtonGroup
        value={value}
        exclusive
        onChange={handleChange}
        aria-label="notification type filter"
        size="small"
        sx={{ flexWrap: "wrap", gap: 0.5 }}
      >
        {FILTERS.map((f) => (
          <ToggleButton
            key={f.value}
            value={f.value}
            aria-label={f.label}
            sx={{
              gap: 0.5,
              px: 1.5,
              textTransform: "none",
              fontWeight: 600,
              fontSize: "0.8rem",
            }}
          >
            {f.icon}
            {f.label}
          </ToggleButton>
        ))}
      </ToggleButtonGroup>
    </Box>
  );
};

export default FilterBar;
