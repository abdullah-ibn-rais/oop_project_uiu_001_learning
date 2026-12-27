# Project: Campus Coin (Simple Overview)

## What is this project?
Campus Coin is a small campus economy website where students use virtual coins to buy food from campus shops and pay each other to finish small tasks. An admin manages and approves everything to keep the system fair.

## Accounts
* People can sign up as a **Student** or a **Vendor**.
* Every new account starts as **pending** and cannot log in until the admin approves it.
* There is one ready-made **Admin** account from the start.
* When a Student is approved, they start with **100 coins**.
* Vendors do not have any personal coins.

## Student Coins
* Students can send coins to other Students.
* Students can request a coin top-up, and the coins are only added after the admin approves it.
* Every Student can see their total balance, frozen coins, free (available) coins, and full coin history.
* **Free coins** are the total coins minus the frozen coins. Students can only spend their free coins.

## Shops
* The admin creates shops and gives each shop a starting amount of coins.
* Both Students and Vendors can join, switch, or leave a shop (one shop at a time).
* A Vendor can only work for the shop they currently belong to.
* All money from food sales goes directly to the shop, never to the Vendor personally.

## Food
* Each food item belongs to one shop and has a name, a making cost, a selling price, and a stock count.
* The admin adds new food items and sets the starting cost and price.
* Vendors can increase food stock, and the shop pays for it using the making cost multiplied by the quantity added.
* Vendors can request a price change for a food item, but the price only updates after the admin approves it.

## Orders
1. A Student orders food from any shop. The total price is temporarily **frozen** from the Student's coins.
2. Only a Vendor who works at that exact shop can accept or reject the order.
3. If the Vendor **accepts**, the Student officially pays, the shop receives the coins, and the food stock goes down.
4. If the Vendor **rejects** (or the Student cancels while it is still pending), the frozen coins are returned to the Student.
* Each order remembers the food's price and making cost at the time it was placed, so future price changes never affect past orders.

## Counting Everything
* Each shop has a page (visible to its Vendors and the admin) that tracks:
  * Current shop coins
  * Food stock
  * Total items sold
  * Total sales
  * Total making cost of sold items
  * Profit (sales minus making cost)
  * Total money spent on restocking
* Every change is recorded so nothing gets lost.

## Work Board (Student Tasks)
1. A Student can post a job with a title, details, a coin reward, and a deadline (number of days). The reward is frozen from the poster's coins.
2. Another Student can accept the job by putting up a deposit equal to **half of the reward** (frozen from their coins). Nobody can accept their own post.
3. The worker submits the job before the deadline.
4. The poster or the admin accepts the finished work. The reward goes from the poster to the worker, and the worker's deposit is unfrozen.
5. **If not submitted in time:** the worker loses their deposit to the poster, the poster's reward is unfrozen, and the job is marked as **failed**.
6. **If nobody takes the job before the deadline:** the poster's reward is unfrozen, and the job is marked as **expired**.
* A job submitted on time is never punished, even if the poster takes a while to review it.
* Deadlines are checked automatically so everything stays up to date.

## Admin Dashboard
* Approve or reject new accounts, top-up requests, and food price changes.
* Create new shops and add new food items.
* View a complete list of all users, shops, orders, work posts, and coin transactions.

## Safety & Rules
* The system automatically prevents bad data—like empty text, negative balances, spending more than you have, or ordering food that is out of stock.
* Actions are always checked to make sure the person is logged in, approved, and has the right role for what they are trying to do (for example, only a Student can order food, and only the right shop's Vendor can accept it).
* No action can ever be paid or processed twice.
