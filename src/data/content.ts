/**
 * Portfolio & Résumé Content (Single Source of Truth)
 * ------------------------------------------------------------------
 * Update your experience, projects, skills, awards, and education here.
 * Personal details, contact info, and external URLs live in ../config/site.ts.
 */
import { site } from '../config/site';

/* ------------------------------------------------------------------ */
/* Telemetry                                                           */
/* ------------------------------------------------------------------ */
export interface TelemetryItem {
  key: string;
  value: string;
  hint: string;
  target: string;
  status?: 'ok';
}

export const telemetry: TelemetryItem[] = [
  { key: 'FLASH', value: '-10~15%', hint: 'Flash usage reduced via log compression', target: 'experience' },
  { key: 'RAM', value: 'RTOS_DMA', hint: 'FreeRTOS / Zephyr real-time firmware', target: 'skills' },
  { key: 'MCU', value: 'Cortex-M33 / nRF5340', hint: 'Primary silicon: NXP MCX N236 and Nordic nRF5340', target: 'projects' },
  { key: 'STACK', value: 'BLE 5.3 / LE Audio', hint: 'Bluetooth LE, BAP unicast & broadcast', target: 'publication' },
  { key: 'SYSTEM', value: 'ONLINE', hint: 'Open to conversations — jump to contact', target: 'contact', status: 'ok' },
];

/* ------------------------------------------------------------------ */
/* Experience                                                          */
/* ------------------------------------------------------------------ */
export interface Role {
  id: string;
  title: string;
  start: string; // ISO yyyy-mm
  end: string | null; // null = present
  period: string;
  current?: boolean;
  summary: string;
  points: string[];
  tags: string[];
}

export const company = {
  name: 'e-Infochips Pvt. Ltd.',
  parent: 'An Arrow Company',
  location: 'Ahmedabad, India',
};

export const roles: Role[] = [
  {
    id: 'engineer',
    title: 'Engineer — Embedded Software',
    start: '2026-11',
    end: null,
    period: 'November 2026 – Present',
    current: true,
    summary:
      'Leading real-time firmware debugging, flash memory optimization, Bluetooth LE Audio feature delivery, and automated protocol validation for wearable products.',
    points: [
      'Resolved 50+ real-time firmware defects using GDB and hardware trace analysis, reducing critical field crashes by ~30%.',
      'Architected custom log-compression pipelines, cutting flash footprint by 10–15% while minimizing USB bandwidth overhead and log loss.',
      'Engineered Embedded C and FreeRTOS firmware features for next-generation wearable Bluetooth audio devices.',
      'Delivered core connectivity flows including connection management, bonding, multipoint/multisource switching, handover, and barge-in.',
      'Implemented Bluetooth LE Audio unicast and broadcast audio profiles under the Basic Audio Profile (BAP).',
      'Executed wireless air-trace root-cause analysis (Wireless Protocol Suite) to isolate complex bonding, PDL walk, unicast, and broadcast failures.',
      'Built automated Bluetooth SIG PTS and regression test suites using Python, Pytest, and Google Bumble, expanding test coverage by ~30%.',
    ],
    tags: ['GDB', 'FreeRTOS', 'LE Audio · BAP', 'Wireless Protocol Suite', 'Pytest', 'Bumble'],
  },
  {
    id: 'associate',
    title: 'Associate Engineer — Embedded Software',
    start: '2024-08',
    end: '2026-10',
    period: 'August 2024 – October 2026',
    summary: 'Embedded C firmware engineering for wearable Bluetooth audio products on FreeRTOS.',
    points: [
      'Developed and maintained production Embedded C firmware for wearable Bluetooth products running on FreeRTOS.',
      'Implemented and stabilized BLE connectivity, pairing, bonding, multipoint, multisource, and LE Audio state machines.',
      'Diagnosed firmware defects and analyzed Bluetooth protocol behavior across host and controller layers.',
      'Streamlined firmware logging diagnostics and automated regression testing workflows.',
      'Partnered with QA and cross-functional teams on interoperability testing and product validation.',
    ],
    tags: ['Embedded C', 'FreeRTOS', 'BLE', 'Multipoint', 'Interop testing'],
  },
  {
    id: 'trainee',
    title: 'Engineer Trainee — Embedded Software',
    start: '2024-01',
    end: '2024-08',
    period: 'January 2024 – August 2024',
    summary: 'Systems programming foundations and bare-metal/RTOS ESP32 BLE firmware development.',
    points: [
      'Mastered C programming, data structures, operating systems internals, and Linux system programming.',
      'Engineered ESP32 BLE firmware in Embedded C covering advertising, extended advertising, scanning, secure pairing, bonding, GAP, and GATT.',
      'Built Python validation scripts and Bash automation tools to accelerate Linux-based firmware workflows.',
    ],
    tags: ['ESP32', 'GAP / GATT', 'Linux', 'Python', 'Bash'],
  },
];

/* ------------------------------------------------------------------ */
/* Projects                                                            */
/* ------------------------------------------------------------------ */
export interface ArchLayer {
  id: string;
  label: string;
  sub: string;
  detail: string;
  /** Visual accent: amber = software, cyan = hardware/bus, green = test/host */
  tone: 'amber' | 'cyan' | 'green' | 'neutral';
  /** Optional side-by-side blocks rendered inside the layer */
  blocks?: string[];
}

export interface CodeSnippet {
  title: string;
  lang: 'c' | 'python';
  file: string;
  code: string;
}

export interface Project {
  id: string;
  index: string;
  name: string;
  tagline: string;
  duration?: string;
  tech: string[];
  description: string;
  overview: string;
  /** Debug-report narrative. Optional: omitted sections are simply not rendered. */
  problem?: string;
  rootCause?: string;
  solution?: string;
  achievements: string[];
  implementation?: { title: string; body: string }[];
  challenges?: { title: string; body: string }[];
  architectureTitle: string;
  architecture: ArchLayer[];
  architectureNote?: string;
  snippets: CodeSnippet[];
  specs: { k: string; v: string }[];
}

export const projects: Project[] = [
  {
    id: 'robotics-brain',
    index: '01',
    name: 'Robotics Brain',
    tagline: 'Embedded Platform for Autonomous Robots',
    duration: 'October 2026 – Present',
    tech: ['C', 'FreeRTOS', 'NXP MCX N236 Cortex-M33', 'Python', 'CMake', 'CTest'],
    description: 'A modular embedded platform designed for autonomous robotics.',
    overview:
      'A layered firmware platform — HAL, drivers and an RTOS integration — running across two NXP MCX N236 (Cortex-M33) boards. It provides the deterministic foundations an autonomous robot needs: a CAN-FD bus between nodes, a microsecond-resolution time base, and a compact binary logging pipeline with host-side decoding.',
    problem:
      'An autonomous robot needs timestamps it can trust and logs that do not disturb the timing they are trying to observe. Timing measurements on the platform showed 11–17.6 µs of jitter — too much noise for a microsecond-resolution time base, and a signal that something in the real-time path was not behaving deterministically.',
    rootCause:
      'Rather than guessing, the jitter was isolated through controlled experiments that varied one factor at a time. The experiments identified scheduler suspension inside RTOS queue operations as the source of the observed 11–17.6 µs spread.',
    solution:
      'A hardware-anchored time base built from the 24 MHz crystal, the PLL and a 64-bit hardware timer gives microsecond resolution without wrap-around concerns. Logging became tokenized binary records — framed with COBS and protected by CRC-16 — so the target emits small packets while a Python decoder reconstructs readable logs from the ELF/DWARF debug information. Everything is validated with unit tests, sanitizers and mutation testing.',
    achievements: [
      'Developed HAL, drivers, and RTOS platform across two NXP MCX N236 boards.',
      'Implemented CAN-FD drivers.',
      'Developed microsecond-resolution time base using a 24 MHz crystal, PLL, and 64-bit hardware timer.',
      'Investigated 11–17.6 µs timing jitter.',
      'Identified queue scheduler suspension through controlled experiments.',
      'Developed tokenized binary logging using COBS and CRC-16.',
      'Built Python ELF/DWARF-based log decoder.',
      'Validated using unit tests, sanitizers, and mutation testing.',
    ],
    implementation: [
      {
        title: 'Hardware Abstraction Layer',
        body: 'Drivers sit behind a HAL so application and RTOS code stay independent of MCX N236 register details, and the same platform runs on both boards.',
      },
      {
        title: 'CAN-FD drivers',
        body: 'CAN-FD driver implementation provides the inter-board communication link of the platform.',
      },
      {
        title: 'Microsecond time base',
        body: 'The 24 MHz crystal feeds the PLL; a 64-bit hardware timer provides a monotonic microsecond counter that will not wrap during the lifetime of the system.',
      },
      {
        title: 'Tokenized binary logging',
        body: 'Log calls emit a compact token plus raw arguments instead of formatted strings. Each record is CRC-16 protected and COBS-framed, so a zero byte always marks a frame boundary and corrupted frames are detected and dropped.',
      },
      {
        title: 'ELF/DWARF log decoder',
        body: 'A Python tool reads the firmware ELF and its DWARF debug information to map tokens back to format strings and source locations, turning binary streams into human-readable logs on the host.',
      },
      {
        title: 'Build & verification',
        body: 'CMake builds with CTest-driven unit tests; sanitizers and mutation testing are used to check that the tests actually catch defects.',
      },
    ],
    challenges: [
      {
        title: 'Finding the source of 11–17.6 µs jitter',
        body: 'Jitter is easy to observe and hard to attribute. Controlled experiments — changing one variable at a time — separated the RTOS queue path from other candidates and identified scheduler suspension as the cause.',
      },
      {
        title: 'Logging without perturbing timing',
        body: 'Formatting strings on-target costs cycles and flash. Tokenization moves the formatting to the host, keeping the on-target cost small and predictable.',
      },
      {
        title: 'Trustworthy tests',
        body: 'Mutation testing verifies that the unit-test suite fails when the code is deliberately broken — a stronger guarantee than coverage alone.',
      },
    ],
    architectureTitle: 'Layered firmware architecture',
    architecture: [
      {
        id: 'app',
        label: 'Application Layer',
        sub: 'Robot behaviour & services',
        detail: 'Application tasks consume the platform services — time, bus communication and logging — without touching hardware registers.',
        tone: 'amber',
      },
      {
        id: 'rtos',
        label: 'RTOS / Scheduler',
        sub: 'FreeRTOS tasks · queues',
        detail: 'FreeRTOS scheduling and inter-task queues. Queue-induced scheduler suspension was identified here as the source of the 11–17.6 µs timing jitter.',
        tone: 'amber',
      },
      {
        id: 'hal',
        label: 'Hardware Abstraction Layer',
        sub: 'Portable driver interfaces',
        detail: 'Stable interfaces between the platform and the MCX N236 peripherals, shared across both boards.',
        tone: 'neutral',
      },
      {
        id: 'drivers',
        label: 'Drivers',
        sub: 'Peripheral drivers',
        detail: 'CAN-FD for inter-board communication, a 64-bit microsecond timer derived from the 24 MHz crystal and PLL, and the COBS + CRC-16 tokenized logging transport.',
        tone: 'cyan',
        blocks: ['CAN-FD', 'Timer · 64-bit µs', 'Logging · COBS/CRC-16'],
      },
      {
        id: 'hw',
        label: 'NXP MCX N236 Hardware',
        sub: 'Arm Cortex-M33 · 2 boards',
        detail: 'Two NXP MCX N236 boards (Arm Cortex-M33) with a 24 MHz crystal as the reference clock.',
        tone: 'cyan',
      },
    ],
    architectureNote: 'Host side: Python ELF/DWARF decoder turns the binary log stream back into readable records.',
    snippets: [
      {
        title: '64-bit microsecond time base',
        lang: 'c',
        file: 'timebase.c',
        code: `/* 24 MHz crystal -> PLL -> 64-bit free-running hardware timer.
 * A 64-bit counter at 1 MHz takes ~584,000 years to wrap,
 * so callers never have to handle overflow. */
#include <stdint.h>
#include "hal_timer.h"

#define TIMEBASE_TICK_HZ   1000000ULL   /* 1 tick = 1 us */

void timebase_init(void)
{
    hal_timer_config_t cfg = {
        .clock_source = HAL_CLK_PLL,     /* derived from 24 MHz XTAL */
        .tick_hz      = TIMEBASE_TICK_HZ,
        .width_bits   = 64,
    };
    hal_timer64_init(&cfg);
    hal_timer64_start();
}

uint64_t timebase_now_us(void)
{
    return hal_timer64_read();          /* monotonic, never wraps */
}`,
      },
      {
        title: 'Tokenized log frame: CRC-16 + COBS',
        lang: 'c',
        file: 'tlog.c',
        code: `/* Frame layout before encoding: [token:u32][args...][crc16:u16]
 * COBS removes every 0x00 byte so 0x00 can delimit frames. */
size_t cobs_encode(const uint8_t *src, size_t len, uint8_t *dst)
{
    size_t read = 0, write = 1, code_idx = 0;
    uint8_t code = 1;

    while (read < len) {
        if (src[read] == 0) {
            dst[code_idx] = code;
            code_idx = write++;
            code = 1;
        } else {
            dst[write++] = src[read];
            if (++code == 0xFF) {
                dst[code_idx] = code;
                code_idx = write++;
                code = 1;
            }
        }
        read++;
    }
    dst[code_idx] = code;
    return write;
}

void tlog_emit(uint32_t token, const void *args, size_t n)
{
    uint8_t raw[TLOG_MAX], enc[TLOG_MAX + TLOG_MAX / 254 + 2];
    size_t len = tlog_pack(raw, token, args, n);
    uint16_t crc = crc16(raw, len);
    raw[len++] = (uint8_t)crc;
    raw[len++] = (uint8_t)(crc >> 8);

    size_t out = cobs_encode(raw, len, enc);
    enc[out++] = 0x00;                  /* frame delimiter */
    log_transport_write(enc, out);
}`,
      },
      {
        title: 'Host decoder: tokens -> source strings',
        lang: 'python',
        file: 'decode_log.py',
        code: `"""Map log tokens back to format strings using the firmware ELF."""
from elftools.elf.elffile import ELFFile

def load_token_table(elf_path: str) -> dict[int, str]:
    table = {}
    with open(elf_path, "rb") as f:
        elf = ELFFile(f)
        section = elf.get_section_by_name(".tlog_strings")
        base = section["sh_addr"]
        data = section.data()
        for token, fmt in iter_entries(data, base):
            table[token] = fmt
    return table

def decode_stream(stream: bytes, table: dict[int, str]):
    for frame in stream.split(b"\\x00"):
        if not frame:
            continue
        raw = cobs_decode(frame)
        payload, crc = raw[:-2], int.from_bytes(raw[-2:], "little")
        if crc16(payload) != crc:
            yield "<corrupt frame dropped>"
            continue
        token = int.from_bytes(payload[:4], "little")
        yield render(table.get(token, f"<unknown 0x{token:08x}>"), payload[4:])`,
      },
    ],
    specs: [
      { k: 'MCU', v: 'NXP MCX N236 · Cortex-M33' },
      { k: 'Boards', v: '2' },
      { k: 'RTOS', v: 'FreeRTOS' },
      { k: 'Bus', v: 'CAN-FD' },
      { k: 'Clock', v: '24 MHz XTAL → PLL' },
      { k: 'Timer', v: '64-bit · µs resolution' },
      { k: 'Log framing', v: 'COBS + CRC-16' },
      { k: 'Build / test', v: 'CMake · CTest' },
    ],
  },
  {
    id: 'canfd-driver',
    index: '02',
    name: 'Bare-Metal CAN-FD Driver (FlexCAN1)',
    tagline: 'Register-level FlexCAN1 CAN-FD between two FRDM-MCXN236',
    tech: ['C', 'Bare-Metal', 'FlexCAN1', 'CAN-FD', 'NXP FRDM-MCXN236', 'Cortex-M33'],
    description:
      'Register-level bare-metal CAN-FD driver in C for two NXP FRDM-MCXN236 boards — no NXP SDK, no CMSIS, no newlib.',
    overview:
      'Register-level C for the NXP FRDM-MCXN236 (Arm Cortex-M33) with no NXP SDK drivers, no CMSIS, and no newlib — built on a hand-written register map (mcxn236_regs.h), custom startup code, and linker script. Connects two FRDM-MCXN236 boards over FlexCAN1 (P4_15 RX / P4_16 TX) and onboard TJA1057 transceivers on header J13, exchanging 64-byte ISO CAN-FD frames at 500 kbit/s nominal and 2 Mbit/s data phase (BRS).',
    achievements: [
      'Wrote a bare-metal FlexCAN1 CAN-FD driver (can1_fd.c) with a hand-written MCXN236 register map, custom startup, and linker script — zero SDK or CMSIS dependencies.',
      'Configured 48 MHz FRO_HF clocking and dual-phase bit timing: 500 kbit/s nominal (CBT) and 2 Mbit/s BRS data phase (FDCBT) with Transceiver Delay Compensation (TDC).',
      'Built a two-board TX/RX link (64-byte payload, ID 0x123) with ACK-timeout abort/retry, byte-level sequence verification, overrun detection, and RGB LED diagnostics.',
    ],
    architectureTitle: 'Two-board bare-metal FlexCAN1 link',
    architecture: [
      {
        id: 'tx-node',
        label: 'TX Node · FRDM-MCXN236',
        sub: 'ROLE=TX · main.c',
        detail:
          'Sends a 64-byte ISO CAN-FD frame (ID 0x123, EDL=1, BRS=1) every 500 ms via SysTick; aborts and retries if the previous frame was not ACKed.',
        tone: 'green',
      },
      {
        id: 'drv',
        label: 'FlexCAN1 Bare-Metal Driver',
        sub: 'can1_fd.c / can1_fd.h · mcxn236_regs.h',
        detail:
          'Brings up FRO_HF 48 MHz clocking, P4_15/P4_16 ALT11 pin mux, Freeze Mode RAM init, 500 kbps / 2 Mbps bit timing with TDC, and 64-byte MB0 TX / MB1 RX.',
        tone: 'amber',
        blocks: ['48 MHz Clock', 'CBT / FDCBT + TDC', 'MB0 TX · MB1 RX'],
      },
      {
        id: 'bus',
        label: 'TJA1057 & CAN-FD Bus',
        sub: 'Header J13 · 500 kbps / 2 Mbps BRS',
        detail:
          'Onboard TJA1057 transceivers on both FRDM-MCXN236 boards linked over twisted pair at header J13.',
        tone: 'cyan',
      },
      {
        id: 'rx-node',
        label: 'RX Node · FRDM-MCXN236',
        sub: 'ROLE=RX · main.c',
        detail:
          'Polls MB1 for ID 0x123, verifies all 64 payload bytes and sequence continuity, tracks overruns, and drives Green/Red/Blue LEDs.',
        tone: 'green',
      },
    ],
    snippets: [
      {
        title: 'TX & RX 64-byte CAN-FD frame loop',
        lang: 'c',
        file: 'src/main.c',
        code: `/* ROLE=TX: send 64-byte ISO CAN-FD frame every 500 ms (ID 0x123, BRS) */
can1_fd_frame_t frame = {
    .id = APP_CAN_ID, .len = APP_PAYLOAD_LEN, .edl = true, .brs = true,
};
for (uint32_t i = 0U; i < APP_PAYLOAD_LEN; i++) {
    frame.data[i] = (uint8_t)(seq + i);
}

can1_fd_status_t st = can1_fd_send(&frame);
if (st == CAN1_FD_BUSY) {
    /* Previous frame got no ACK within 500 ms: abort and retry. */
    (void)can1_fd_abort_tx();
    st = can1_fd_send(&frame);
}

/* ROLE=RX: poll MB1 and verify payload + sequence continuity */
can1_fd_status_t rx_st = can1_fd_receive(&frame);
if (rx_st == CAN1_FD_OK && payload_ok(&frame)) {
    if (have_seq && frame.data[0] != exp_seq) {
        g_rx_seq_gaps++;
    }
    exp_seq = (uint8_t)(frame.data[0] + 1U);
    board_led_toggle(LED_GREEN);
}`,
      },
      {
        title: 'FlexCAN1 bit timing, TDC & 64-byte MB setup',
        lang: 'c',
        file: 'src/can1_fd.c',
        code: `/* Enable ISO CAN-FD and IDE/RTR comparison for RX matching. */
CAN1->CTRL2 = CAN_CTRL2_ISOCANFDEN_MASK | CAN_CTRL2_EACEN_MASK |
              CAN_CTRL2_RRS_MASK | CAN_CTRL2_TASD(0x16U);

/* Nominal phase: 500 kbit/s from 48 MHz FRO_HF (96 TQ). */
CAN1->CBT = CAN_CBT_BTF_MASK | CAN_CBT_EPRESDIV(NOM_PRESC - 1U) |
            CAN_CBT_ERJW(NOM_RJW - 1U) | CAN_CBT_EPROPSEG(NOM_PROPSEG - 1U) |
            CAN_CBT_EPSEG1(NOM_PSEG1 - 1U) | CAN_CBT_EPSEG2(NOM_PSEG2 - 1U);

/* Data phase (BRS): 2 Mbit/s (24 TQ) + Transceiver Delay Compensation. */
CAN1->FDCBT = CAN_FDCBT_FPRESDIV(DAT_PRESC - 1U) | CAN_FDCBT_FRJW(DAT_RJW - 1U) |
              CAN_FDCBT_FPROPSEG(DAT_PROPSEG) |
              CAN_FDCBT_FPSEG1(DAT_PSEG1 - 1U) | CAN_FDCBT_FPSEG2(DAT_PSEG2 - 1U);

CAN1->FDCTRL = CAN_FDCTRL_FDRATE_MASK | CAN_FDCTRL_MBDSR0(FDCTRL_MBDSR_64B) |
               CAN_FDCTRL_TDCEN_MASK  | CAN_FDCTRL_TDCOFF(DAT_TDCOFF);

/* MB0 = TX inactive; MB1 = RX exact standard-ID match. */
TX_MB->CS = CAN_CS_CODE(MB_CODE_TX_INACTIVE);
CAN1->RXIMR[CAN1_FD_RX_MB] = RXIMR_RTR_MASK | RXIMR_IDE_MASK | CAN_ID_STD_MASK;
RX_MB->ID = CAN_ID_STD(rx_id);
RX_MB->CS = CAN_CS_CODE(MB_CODE_RX_EMPTY);`,
      },
    ],
    specs: [
      { k: 'Boards', v: '2 × FRDM-MCXN236' },
      { k: 'MCU', v: 'NXP MCXN236 · Cortex-M33' },
      { k: 'Peripheral', v: 'FlexCAN1 · TJA1057 (J13)' },
      { k: 'Bitrate', v: '500 kbps nominal · 2 Mbps BRS' },
      { k: 'Payload', v: '64-byte ISO CAN-FD' },
      { k: 'Stack', v: 'Bare-metal C (no SDK / CMSIS)' },
    ],
  },
  {
    id: 'le-audio-tester',
    index: '03',
    name: 'Bluetooth LE Audio Tester',
    tagline: 'Cost-effective LE Audio source tester',
    tech: ['C', 'Zephyr RTOS', 'nRF5340 Audio DK', 'LC3'],
    description: 'A cost-effective Bluetooth LE Audio source tester.',
    overview:
      'An LE Audio source built on Zephyr RTOS and the nRF5340 Audio DK that acts as the "other side" when testing LE Audio products. It discovers devices, connects, pairs and bonds, reconnects, and streams LC3-encoded audio — exercising the same workflows a real phone or broadcaster would.',
    problem:
      'Testing LE Audio sinks requires a controllable, repeatable LE Audio source. Dedicated test equipment is expensive, and phones are hard to script. Interoperability issues seen in the field also need to be reproduced on demand.',
    rootCause:
      'Interoperability problems in LE Audio usually live in the exchange between devices, not in one device alone — so investigation is driven by air traces that show exactly what each side sent and when. Having a programmable source makes those scenarios reproducible instead of anecdotal.',
    solution:
      'Use an nRF5340 Audio DK — or any HCI controller — as the LE Audio source. Zephyr provides the Bluetooth host and LE Audio stack; the tester implements LC3 encoding, discovery, connection establishment, pairing, bonding and reconnection workflows, giving an affordable source that can be driven by automated tests.',
    achievements: [
      'Implemented LC3 codec functionality.',
      'Developed Bluetooth device discovery.',
      'Implemented connection establishment.',
      'Worked on pairing and bonding.',
      'Implemented reconnection workflows.',
      'Investigated air-trace interoperability issues.',
      'Explored using an nRF5340 Audio DK or HCI controller for affordable LE Audio testing.',
    ],
    implementation: [
      {
        title: 'Zephyr on nRF5340',
        body: 'The nRF5340 is a dual-core SoC: the application core runs the Zephyr application and Bluetooth host; the network core runs the Bluetooth LE controller, connected over HCI.',
      },
      {
        title: 'LC3 audio path',
        body: 'Audio frames are encoded with LC3 — the mandatory LE Audio codec — before being handed to the isochronous channels for transmission.',
      },
      {
        title: 'Discovery & connection',
        body: 'Scanning discovers LE Audio sinks; the tester then establishes the connection and proceeds to security and audio setup.',
      },
      {
        title: 'Pairing, bonding & reconnection',
        body: 'Bonding information is stored so that reconnection workflows can be exercised repeatedly — a common source of field interoperability issues.',
      },
      {
        title: 'HCI controller option',
        body: 'Because the host talks to the controller over standard HCI, the same approach can use an nRF5340 Audio DK or any HCI controller, keeping the test setup affordable.',
      },
    ],
    challenges: [
      {
        title: 'Interoperability across vendors',
        body: 'LE Audio is young and implementations differ. Air-trace analysis is used to compare what was expected with what actually happened over the air.',
      },
      {
        title: 'Reproducible reconnection',
        body: 'Reconnection paths depend on stored bonding state. A programmable source lets these paths be repeated deterministically.',
      },
      {
        title: 'Keeping it affordable',
        body: 'Building on a development kit or generic HCI controller instead of dedicated test hardware keeps the cost low while staying standards-based.',
      },
    ],
    architectureTitle: 'Bluetooth LE Audio source architecture',
    architecture: [
      {
        id: 'tester',
        label: 'Tester Application',
        sub: 'Discovery · connect · bond · reconnect',
        detail: 'Test workflows: device discovery, connection establishment, pairing and bonding, and reconnection.',
        tone: 'green',
      },
      {
        id: 'audio',
        label: 'LE Audio Profiles + Codec',
        sub: 'BAP unicast / broadcast',
        detail: 'The Basic Audio Profile (BAP) configures audio streams for unicast or broadcast; LC3 encodes the audio frames.',
        tone: 'amber',
        blocks: ['BAP', 'LC3 codec'],
      },
      {
        id: 'host',
        label: 'Zephyr Bluetooth Host',
        sub: 'GAP · GATT · SMP · ISO',
        detail: 'Zephyr RTOS Bluetooth host stack: discovery and connections (GAP), attribute access (GATT), security (SMP) and isochronous channels (ISO). Runs on the nRF5340 application core.',
        tone: 'amber',
        blocks: ['GAP', 'GATT', 'SMP', 'ISO'],
      },
      {
        id: 'hci',
        label: 'HCI',
        sub: 'Host ↔ Controller interface',
        detail: 'The standard Host Controller Interface. Because it is standard, the controller can be the nRF5340 Audio DK or any HCI controller.',
        tone: 'neutral',
      },
      {
        id: 'ctrl',
        label: 'LE Controller',
        sub: 'nRF5340 network core · Link Layer · ISO',
        detail: 'The Bluetooth LE controller (link layer and isochronous channels) on the nRF5340 network core, or an external HCI controller.',
        tone: 'cyan',
      },
      {
        id: 'air',
        label: '2.4 GHz Radio → Device Under Test',
        sub: 'LE Audio sink',
        detail: 'Over the air to the LE Audio sink under test. Air traces captured here drive interoperability root-cause analysis.',
        tone: 'cyan',
      },
    ],
    architectureNote: 'nRF5340: application core (host + app) and network core (controller) linked over HCI.',
    snippets: [
      {
        title: 'Discover LE Audio sinks (Zephyr)',
        lang: 'c',
        file: 'discovery.c',
        code: `#include <zephyr/bluetooth/bluetooth.h>
#include <zephyr/bluetooth/uuid.h>

/* Look for the Audio Stream Control Service UUID in adverts */
static bool has_ascs(struct bt_data *data, void *user_data)
{
    bool *found = user_data;

    if (data->type == BT_DATA_SVC_DATA16 && data->data_len >= 2) {
        uint16_t uuid = sys_get_le16(data->data);
        if (uuid == BT_UUID_ASCS_VAL) {
            *found = true;
            return false;           /* stop parsing */
        }
    }
    return true;
}

static void device_found(const bt_addr_le_t *addr, int8_t rssi,
                         uint8_t type, struct net_buf_simple *ad)
{
    bool is_sink = false;

    bt_data_parse(ad, has_ascs, &is_sink);
    if (is_sink) {
        bt_le_scan_stop();
        tester_connect(addr);       /* -> connection establishment */
    }
}

int tester_start_discovery(void)
{
    return bt_le_scan_start(BT_LE_SCAN_PASSIVE, device_found);
}`,
      },
      {
        title: 'Reconnect to a bonded sink',
        lang: 'c',
        file: 'reconnect.c',
        code: `/* Iterate stored bonds and try to reconnect to each one. */
static void try_bonded(const struct bt_bond_info *info, void *user_data)
{
    struct bt_conn *conn = NULL;
    int err = bt_conn_le_create(&info->addr, BT_CONN_LE_CREATE_CONN,
                                BT_LE_CONN_PARAM_DEFAULT, &conn);
    if (err) {
        LOG_WRN("reconnect %s failed (%d)", addr_str(&info->addr), err);
        return;
    }
    bt_conn_unref(conn);            /* connected() callback takes over */
}

void tester_reconnect_bonded(void)
{
    bt_foreach_bond(BT_ID_DEFAULT, try_bonded, NULL);
}`,
      },
    ],
    specs: [
      { k: 'SoC', v: 'nRF5340 (dual Cortex-M33)' },
      { k: 'Board', v: 'nRF5340 Audio DK' },
      { k: 'RTOS', v: 'Zephyr' },
      { k: 'Codec', v: 'LC3' },
      { k: 'Profile', v: 'BAP' },
      { k: 'Controller', v: 'nRF5340 net core / any HCI' },
    ],
  },
];

/* ------------------------------------------------------------------ */
/* Skills                                                              */
/* ------------------------------------------------------------------ */
export interface SkillGroup {
  id: string;
  port: string;
  name: string;
  tone: 'amber' | 'cyan' | 'green' | 'violet';
  items: string[];
}

export const skillGroups: SkillGroup[] = [
  {
    id: 'lang',
    port: 'PORT_A',
    name: 'Languages & RTOS',
    tone: 'amber',
    items: ['C', 'Embedded C', 'C++', 'Python', 'FreeRTOS', 'Zephyr RTOS', 'Event-Driven Systems', 'Interrupts', 'Timers'],
  },
  {
    id: 'proto',
    port: 'PORT_B',
    name: 'Protocols & Buses',
    tone: 'cyan',
    items: ['UART', 'USB', 'I2C', 'CAN-FD', 'BLE GAP/GATT', 'BLE Audio BAP', 'Pairing', 'Bonding'],
  },
  {
    id: 'hw',
    port: 'PORT_C',
    name: 'Hardware & MCUs',
    tone: 'green',
    items: ['ARM Cortex-M33', 'NXP FRDM-MCXN236', 'nRF5340 Audio DK', 'ESP32', 'Custom Boards'],
  },
  {
    id: 'tools',
    port: 'PORT_D',
    name: 'Debugging & Tooling',
    tone: 'violet',
    items: [
      'GDB', 'PyDbg', 'J-Link', 'Logic Analyzer', 'Segger Tools', 'Wireshark', 'Wireless Protocol Suite',
      'Git', 'GitHub', 'Gerrit', 'Jira', 'CMake', 'Conan', 'GCC', 'Pytest', 'Bumble', 'Linux', 'Bash',
    ],
  },
];

/* ------------------------------------------------------------------ */
/* Recognition, publication, education                                 */
/* ------------------------------------------------------------------ */
export const award = {
  name: 'iEnrichLives Award',
  category: 'Continuous Learning',
  organization: 'e-Infochips (An Arrow Company)',
};

export const publication = {
  title: 'Revolutionizing LE Audio Testing: Affordable Automation with nRF5340 Audio DK or any HCI Controller',
  description:
    'How an nRF5340 Audio DK — or any HCI controller — can serve as an affordable, automatable LE Audio test source, replacing expensive dedicated equipment for repeatable LE Audio product testing.',
  publisher: 'e-Infochips Blog',
  url: site.articleUrl,
  topics: ['LE Audio', 'nRF5340', 'HCI', 'Test automation'],
};

export const education = {
  degree: 'B.E. in Electronics & Communication Engineering',
  institution: 'LD College of Engineering (LDCE)',
  city: 'Ahmedabad',
  period: '2020 – 2024',
  cgpa: '8.29',
  cgpaScale: '10',
};

export const navItems = [
  { id: 'experience', label: 'Experience' },
  { id: 'projects', label: 'Projects' },
  { id: 'skills', label: 'Skills' },
  { id: 'publication', label: 'Writing' },
  { id: 'education', label: 'Education' },
  { id: 'contact', label: 'Contact' },
] as const;
