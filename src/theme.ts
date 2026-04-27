import type { MantineTheme, MantineProvider, MantineColorsTuple, MantineShadowsValues } from '@mantine/core';
import { createTheme } from '@mantine/core'; // Ensure createTheme is imported as a function

export const theme: MantineTheme = createTheme({
  // Minimal Mantine theme configuration
  colors: {
    dark: ['#1a1b1e', '#2c2d30', '#3c3d40', '#4c4d50', '#5c5d60', '#6c6d70', '#7c7d80', '#8c8d90', '#9ca0a3', '#adb2b6'] as MantineColorsTuple, // Updated dark color palette for better contrast
    gray: ['#f8f9fa', '#e9ecef', '#dee2e6', '#ced4da', '#adb5bd', '#868e96', '#495057', '#343a40', '#212529', '#121212'] as MantineColorsTuple,
    red: ['#ffebee', '#ffcdd2', '#ef9a9a', '#e57373', '#ef5350', '#e53935', '#d32f2f', '#c62828', '#b71c1c', '#fce4ec'] as MantineColorsTuple,
    pink: ['#fce4ec', '#f8bbd0', '#f48fb1', '#ec407a', '#e91e63', '#d81b60', '#c2185b', '#ad1457', '#880e4f', '#f8bbd0'] as MantineColorsTuple,
    grape: ['#f3e5f5', '#e1bee7', '#ce93d8', '#ba68c8', '#ab47bc', '#8e44ad', '#7b1fa2', '#6a1b9a', '#4a148c', '#e1bee7'] as MantineColorsTuple,
    violet: ['#f3e5f5', '#e1bee7', '#ce93d8', '#ba68c8', '#ab47bc', '#8e44ad', '#7b1fa2', '#6a1b9a', '#4a148c', '#e1bee7'] as MantineColorsTuple,
    blue: ['#e3f2fd', '#bbdefb', '#90caf9', '#64b5f6', '#42a5f5', '#2196f3', '#1976d2', '#1565c0', '#0d47a1', '#e3f2fd'] as MantineColorsTuple,
    cyan: ['#e0f7fa', '#b2ebf2', '#80deea', '#4dd0e1', '#26c6da', '#00bcd4', '#00acc1', '#0097a7', '#00838f', '#e0f7fa'] as MantineColorsTuple,
    teal: ['#e0f2f1', '#b2dfdb', '#80cbc4', '#4db6ac', '#26a69a', '#009688', '#00897b', '#00796b', '#00695c', '#e0f2f1'] as MantineColorsTuple,
    green: ['#e8f5e9', '#c8e6c9', '#a5d6a7', '#81c784', '#66bb6a', '#4caf50', '#43a047', '#388e3c', '#2e7d32', '#e8f5e9'] as MantineColorsTuple,
    lime: ['#f4ffeb', '#dcedc8', '#c5e1a5', '#aed581', '#9ccc65', '#8bc34a', '#7cb342', '#66bb6a', '#558b2f', '#dce7c8'] as MantineColorsTuple,
    yellow: ['#fffde7', '#fff9c4', '#fff59d', '#fff176', '#ffee58', '#ffeb3b', '#fdd835', '#fbc02d', '#f57f17', '#fff9c4'] as MantineColorsTuple,
    orange: ['#fff3e0', '#ffe0b2', '#ffcc80', '#ffb74d', '#ffa726', '#ff9800', '#fb8c00', '#f57c00', '#e65100', '#ffe0b2'] as MantineColorsTuple,
    indigo: ['#e8eaf6', '#c5cae9', '#9fa8da', '#7986cb', '#5c6bc0', '#3f51b5', '#3949ab', '#303f9f', '#283593', '#e8eaf6'] as MantineColorsTuple,
  },
  shadows: {
    xs: '0px 1px 3px rgba(0, 0, 0, 0.05), 0px 1px 2px rgba(0, 0, 0, 0.06)',
    sm: '0px 2px 8px rgba(0, 0, 0, 0.08), 0px 1px 4px rgba(0, 0, 0, 0.06)',
    md: '0px 4px 12px rgba(0, 0, 0, 0.09), 0px 2px 8px rgba(0, 0, 0, 0.07), 0px 1px 4px rgba(0, 0, 0, 0.05)',
    lg: '0px 8px 20px rgba(0, 0, 0, 0.1), 0px 4px 12px rgba(0, 0, 0, 0.07), 0px 2px 8px rgba(0, 0, 0, 0.05)',
    xl: '0px 16px 32px rgba(0,0,0,0.12), 0px 8px 16px rgba(0,0,0,0.1), 0px 4px 8px rgba(0,0,0,0.06), 0px 2px 4px rgba(0,0,0,0.04)',
  },
  focusRing: 'auto',
  scale: 1, // Default scale
  fontSmoothing: true,
  white: '#ffffff', // Default white
  black: '#000000', // Default black
  primaryColor: 'lime', // Set primary color to lime for GridForge branding
  primaryShade: 7,
  fontFamily: "var(--font-heading), sans-serif",
  fontFamilyMonospace: "var(--font-mono), monospace",
  defaultRadius: 'md',
});
