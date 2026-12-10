# Pokédex Royal Edition

Aplicación web minimalista de Pokédex diseñada con una paleta **Royal Blue** (`#2246C7` / `#4169E1`) en **React**, **Vite** y **Tailwind CSS v4**, conectada en tiempo real a [PokéAPI v2](https://pokeapi.co/).

## Características principales

- **Explorador de 1,025 especies (Kanto a Paldea):** Búsqueda instantánea por nombre o número (`/` para enfocar el buscador), filtros por tipo y región, selector de resultados por página (`12`, `16`, `24`, `36`) y botón **Aleatorio**.
- **Personajes oficiales animados:** Compañero Pokémon animado en la barra lateral (`Lucario`, `Greninja`, `Piplup`, `Pikachu`), modo **Animados** en las tarjetas y previsualización animada / ilustración oficial / variocolor en el panel de detalle.
- **Panel de inspección:** Descripción en español, estadísticas base, habilidades, debilidades y resistencias por tipo, cadena evolutiva navegable y reproducción del grito oficial.
- **Mi Colección:** Captura y gestiona tu colección personal guardada automáticamente en `localStorage`.
- **Comparador de Especies:** Compara estadísticas base y atributos físicos de dos Pokémon frente a frente.
- **Tema Claro (Royal Blue) y Oscuro (Royal Navy).**

## Stack

- Node.js + npm
- React 19 + Vite 8
- Tailwind CSS v4
- Lucide React

## Instalación y ejecución

```bash
npm install
npm run dev
```

Para generar el build de producción:

```bash
npm run build
npm run preview
```
