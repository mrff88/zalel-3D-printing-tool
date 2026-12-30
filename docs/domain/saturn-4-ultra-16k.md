# Elegoo Saturn 4 Ultra 16K

Date: 2026-12-30  
Role: reference for later tools. The v1 scale converter does not use this profile.

## Specs used by this project

| Item | Value |
| --- | --- |
| Build volume | 211.68 × 118.37 × 220 mm (X × Y × Z) |
| LCD | 10-inch monochrome, 15120 × 6230 |
| XY pixel size | 14 × 19 µm |
| Z accuracy | 0.02 mm |
| Layer thickness | 0.01–0.2 mm |
| Process | MSLA, 405 nm |

Pixel check: `14 µm × 15120 = 211.68 mm`, and `19 µm × 6230 = 118.37 mm`. Pixels are rectangular, so a feature that is “2 pixels” wide is 28 µm on X and 38 µm on Y.

Sources:

- [Elegoo US product page](https://us.elegoo.com/products/saturn-4-ultra-16k-10inch-monochrome-lcd-resin-3d-printer)
- [Saturn 4 Ultra 16K user manual](https://elegoo-downloads.oss-us-west-1.aliyuncs.com/tutorials/saturn-series/en/ELEGOO%20Saturn%204%20Ultra%2016K%20MSLA%20Photocuring%203D%20Printer%20User%20Manual.pdf)

## Saved examples for a future fit check

These are not v1 results. They record why printer checks were deferred as their own tool.

A 1.8 m person:

| Scale | Model height | Against the plate |
| --- | --- | --- |
| 1/12 | 150 mm | Fits X, Y, and Z |
| 1/10 | 180 mm | Fits X (211.68) and Z (220). Exceeds Y (118.37) |
| 1/8 | 225 mm | Exceeds X, Y, and Z |

A 2 mm real engraving at 1/64 is 0.03125 mm, which is 31.25 µm: about 2.2 pixels on the 14 µm axis and about 1.6 pixels on the 19 µm axis.

## Later inputs this profile implies

- Usable volume after a raft or support margin
- Which subject axis lies on printer Z
- Minimum feature versus pixel size on X and on Y separately
- Section count when a length exceeds the chosen axis
