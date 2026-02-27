# Project Manifesto

## 1. Project Title & One-Liner
- Project Title:  Scrappify: A Multi-Service Scrap Business Management System
One-Liner: A multi-service web and mobile application for scrap business owners, traders, and consumers that digitizes inventory and financial operations while providing an integrated marketplace for affordable, reusable scrap materials.

## 2. Problem Statement
- For:
 Scrap business owners, small-to-medium scrap shop operators, and independent scrap traders
Who want to:
 Digitize and accurately manage their inventory, purchases, sales, expenses, and profit while reducing reliance on manual paper-based records
Our project is a:
 Multi-service web-based scrap business management and marketplace system
That provides:
 Centralized inventory tracking, financial monitoring, automated reporting, and an integrated marketplace that connects sellers and buyers in one digital platform

## 3. User Persona
- Describe the single individual you are building this for. Give them a name.
Name: Francisca Morales
Role / Situation:
 Francisca is a small junk shop owner who manages daily scrap buying, selling, inventory, and expenses. She currently relies on handwritten logs, notebooks, and manual calculations to track materials, prices, and profits.
 
 
- Goals (related to the project):
Digitize her inventory and stop relying on paper records
Accurately track purchases and sales with varying buying prices per seller
Monitor real-time stock levels to avoid shortages or overstocking
Easily compute daily, weekly, and monthly profits
Generate clear financial reports for business planning
Expand her business by selling good-quality scraps to consumers through an online marketplace
 
- Frustrations (related to the problem being solved):
Paper records are easily lost, damaged, or inconsistent
Difficulty tracking which materials are profitable due to different purchase prices
Time-consuming manual calculations of profit and expenses
No clear overview of business performance
Missed opportunities to resell reusable scrap materials to consumers
 

 
 
## 4. Feature Prioritization (The MoSCoW Method)
- Be ruthless. Your "Must Have" list should be as small as possible.
Must Have (MVP Launch-Critical)
These features are non-negotiable for the first version. The app is not viable without them.
User authentication (Admin role only)
Materials management with stock tracking (min/max, in stock / low stock / out of stock)
Buy (purchase) and Sales transaction recording with accurate profit computation
Dashboard with real-time financial and inventory overview
Should Have (Important, but not for V1)
The app works without these, but they are high-priority additions for V2.
Expenses management linked to financial summaries
Printable financial reports (daily, weekly, monthly, custom range)
Printable financial reports (daily, weekly, monthly, custom range)
Could Have (Nice Additions for the Future)
Desirable features that are not a priority. "Wouldn't it be cool if..."
Marketplace for selling reusable scrap materials to consumers
Staff/employee accounts with limited permissions
Export reports to PDF/CSV formats
Won't Have (Explicitly Out of Scope)
Features you are consciously choosing not to build for this version. This prevents scope creep.
Mobile application version
Online payment processing for marketplace orders
Advanced analytics and forecasting using AI or machine learning

## 5. Core User Flow
Use BPMN to model your core user flow and place it here. Use https://online.visual-paradigm.com to design your BPMN
## 6. High-Level Data Schema

- ##  BPMN Scrappify

![](images/image1.jpg)


- ## Physical ERD Scrappify

![](images/image2.png)













Your Data Models:
Model 1: Material
Attributes:
id
name
category
unit (kg / pcs)
description
default_price
current_stock
min_stock_level
max_stock_level
stock_status
status (active / inactive)
Model 2: Purchase
Attributes:
id
material_id
seller_name
quantity
buying_price
total_cost
date_created
status (active / void)
Model 3: Sale
Attributes:
id
material_id
buyer_id
buyer_name
quantity
selling_price
total_amount
profit
date_created

## 7. Proposed Tech Stack
Your best guess at the tools you will use. It's okay if this changes.
Frontend: React  + TailwindCSS
Backend: Java/Spring Boot (REST API)
Database: PostgreSQL
Deployment: (e.g., Vercel, Heroku, AWS, University Server)

## 8. MVP Milestone Tracker (6-Week Example)
Set a clear, primary goal for each week.
Week 1 Goal: Database + Authentication
Week 2 Goal: Inventory & Materials
Week 3 Goal: Buy & Sales Logic
Week 4 Goal: Dashboard, Expenses, and Basic Reports
Week 5 Goal: UI Improvement, Testing, and Bug Fixing
Week 6 Goal: Dashboard, Expenses, and Basic Reports

## 9. Definition of Done


## The Scrappify MVP is considered done when the following are met:

### MVP features are complete

- Admin authentication is functional.

- Materials management with stock tracking is implemented.

- Purchase and sales transactions correctly update stock and compute profit.

 ### Data models are correctly implemented

- Material, Purchase, and Sale models follow the defined schema.


 ### Core user flow works end-to-end

- Admin can log in, manage materials, record purchases and sales, and view results without errors.

- Build using React, Spring Boot, and PostgreSQL.

- Matches the problem statement and user persona.

- Excludes mobile apps, online payments, and AI features.
 

