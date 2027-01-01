/** Shared data for the hero MCU schematic (flat SVG fallback and 3D scene). */

export type Slot = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7;

export interface McuTarget {
  id: string;
  part: string;
  vendor: string;
  /** Second line printed on the die */
  die: string;
  /** Caption shown under the schematic */
  subtitle: string;
  /** Simulated bus frame preview */
  frame: { bus: string; id: string; payload: string };
  /** Active buses: which trace slot carries which signal */
  buses: { slot: Slot; label: string }[];
}

/** Platforms worked on — one is shown at a time. */
export const TARGETS: McuTarget[] = [
  {
    id: 'mcx',
    part: 'MCX N236',
    vendor: 'NXP',
    die: 'ARM CORTEX-M33',
    subtitle: 'NXP Cortex-M33 • CAN-FD & Real-Time Control',
    frame: { bus: 'CAN-FD 5Mbps', id: '0x18A', payload: '48 65 6C 6C 6F 00 4F 4B' },
    buses: [
      { slot: 2, label: 'CAN-FD' },
      { slot: 1, label: 'SWD' },
      { slot: 4, label: 'SPI' },
      { slot: 3, label: 'UART' },
    ],
  },
  {
    id: 'nrf',
    part: 'nRF5340',
    vendor: 'NORDIC',
    die: 'AUDIO DK · DUAL M33',
    subtitle: 'nRF5340 Audio DK • LE Audio & HCI Automation',
    frame: { bus: 'BAP ISO/LC3', id: 'CIS:01', payload: '10ms · 48kHz · 96kbps' },
    buses: [
      { slot: 4, label: 'BLE / LC3' },
      { slot: 5, label: 'USB HCI' },
      { slot: 3, label: 'I2S' },
      { slot: 1, label: 'SWD' },
    ],
  },
  {
    id: 'esp',
    part: 'ESP32',
    vendor: 'ESPRESSIF',
    die: 'WI-FI + BLE SoC',
    subtitle: 'Espressif • FreeRTOS & Wireless Edge',
    frame: { bus: 'BLE GATT', id: 'ADV:EXT', payload: '02 01 06 09 FF 59 4B 50' },
    buses: [
      { slot: 4, label: 'Wi-Fi / BLE' },
      { slot: 2, label: 'UART' },
      { slot: 5, label: 'SPI' },
      { slot: 6, label: 'PWM' },
    ],
  },
];

/* Fixed routing for eight trace slots: pin → bend → via, plus where the label sits. */
export const SLOTS: { d: string; via: [number, number]; label: [number, number]; anchor: 'start' | 'middle' | 'end' }[] = [
  { d: 'M240.1 120 V90 L190 40', via: [190, 40], label: [190, 24], anchor: 'middle' },           // 0 top-left
  { d: 'M293.2 120 V90 L343 40', via: [343, 40], label: [343, 24], anchor: 'middle' },           // 1 top-right
  { d: 'M170 150.3 H128 L108 130.3 H48', via: [48, 130.3], label: [40, 114], anchor: 'start' },  // 2 left-top
  { d: 'M170 256.5 H128 L108 276.5 H48', via: [48, 276.5], label: [40, 302], anchor: 'start' },  // 3 left-bottom
  { d: 'M350 150.3 H392 L412 130.3 H472', via: [472, 130.3], label: [480, 114], anchor: 'end' }, // 4 right-top
  { d: 'M350 256.5 H392 L412 276.5 H472', via: [472, 276.5], label: [480, 302], anchor: 'end' }, // 5 right-bottom
  { d: 'M240.1 300 V330 L190 380', via: [190, 380], label: [190, 404], anchor: 'middle' },       // 6 bottom-left
  { d: 'M293.2 300 V330 L343 380', via: [343, 380], label: [343, 404], anchor: 'middle' },       // 7 bottom-right
];

/** Pin offsets along each 160-unit package edge */
export const PINS = Array.from({ length: 12 }, (_, i) => 7 + i * (146 / 11));
