import { createContext, useContext } from 'react';

/** True when Datasheet Mode (print-friendly spec layout) is active. */
export const DatasheetContext = createContext(false);
export const useDatasheet = () => useContext(DatasheetContext);
