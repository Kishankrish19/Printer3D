# # import undetected_chromedriver as uc
# # from selenium.webdriver.common.by import By
# # from selenium.webdriver.support.ui import WebDriverWait
# # from selenium.webdriver.support import expected_conditions as EC
# # import json
# # import time
# # import random
# # from datetime import datetime

# # def get_with_fallback(driver, strategies, extract_attribute="text"):
# #     """
# #     Tries a list of strategies (A -> B -> C -> D) until one works.
# #     strategies: list of tuples (By.TYPE, "selector")
# #     """
# #     for by_type, selector in strategies:
# #         try:
# #             element = driver.find_element(by_type, selector)
# #             if extract_attribute == "text":
# #                 return element.text.strip()
# #             else:
# #                 return element.get_attribute(extract_attribute)
# #         except Exception:
# #             continue # If A fails, try B, etc.
# #     return None # If everything fails

# # def scrape_full_ecommerce_data():
# #     options = uc.ChromeOptions()
# #     options.add_argument('--window-size=1920,1080')
    
# #     print("Launching stealth browser...")
# #     driver = uc.Chrome(options=options, version_main=145)

# #     # Initialize the exact JSON structure you requested
# #     final_data = {
# #         "carousel_images": [
# #             {
# #                 "id": 1,
# #                 "image_url": "https://media.printables.com/media/prints/1608803/images/15123349_11c34/parcel-opener-banner.png", # Placeholder/Mock
# #                 "display_order": 1
# #             }
# #         ],
# #         "categories": [
# #             {
# #                 "id": 1,
# #                 "name": "3D Printable Models & Tools",
# #                 "image_url": "https://www.3dnatives.com/en/wp-content/uploads/sites/2/2024/04/RP-Parts-1.jpg"
# #             }
# #         ],
# #         "products": []
# #     }

# #     try:
# #         # 1. Get the initial links (limiting to first 5 for safety, adjust as needed)
# #         print("Step 1: Fetching model links from homepage...")
# #         driver.get("https://www.printables.com/model")
# #         time.sleep(5)
# #         driver.execute_script("window.scrollTo(0, 1000);")
# #         time.sleep(3)

# #         links = driver.find_elements(By.XPATH, "//a[contains(@href, '/model/')]")
# #         model_urls = []
# #         for link in links:
# #             url = link.get_attribute("href")
# #             if url and url not in model_urls:
# #                 model_urls.append(url)
        
# #         # Limit to 5 models for this run so you don't get banned for visiting 36 pages instantly
# #         model_urls = model_urls[:10] 
# #         print(f"Found links. Proceeding to deep-scrape {len(model_urls)} models...")

# #         # 2. Visit each link and extract deep data with Fallbacks
# #         for idx, url in enumerate(model_urls):
# #             print(f"\nScraping [{idx+1}/{len(model_urls)}]: {url}")
# #             driver.get(url)
# #             time.sleep(random.uniform(4, 7)) # Crucial delay to act human
            
# #             # === EXTRACT TITLE (Strategies A -> B -> C) ===
# #             title = get_with_fallback(driver, [
# #                 (By.TAG_NAME, "h1"),                           # A: Standard H1
# #                 (By.CSS_SELECTOR, "detail-header h2"),         # B: Detail header
# #                 (By.XPATH, "//meta[@property='og:title']")     # C: Meta tag
# #             ], "text")
# #             # If meta tag was used, it needs "content" attribute, fallback logic tweak:
# #             if not title:
# #                 try: title = driver.find_element(By.XPATH, "//meta[@property='og:title']").get_attribute("content")
# #                 except: title = f"Unknown Product {idx}"

# #             # === EXTRACT MAIN IMAGE (Strategies A -> B -> C) ===
# #             main_image = get_with_fallback(driver, [
# #                 (By.XPATH, "//meta[@property='og:image']"),    # A: Social share image (Most reliable)
# #                 (By.CSS_SELECTOR, "img.w-full.h-full.object-contain"), # B: Main gallery image
# #                 (By.CSS_SELECTOR, "carousel img")              # C: First carousel image
# #             ], "content") # Usually in 'content' for meta, 'src' for img
            
# #             if not main_image or "http" not in main_image:
# #                 main_image = get_with_fallback(driver, [(By.CSS_SELECTOR, "img[src*='media.printables.com']")], "src")
# #             if not main_image: main_image = "https://via.placeholder.com/800" # Ultimate fallback

# #             # === EXTRACT DESCRIPTION (Strategies A -> B -> C) ===
# #             description = get_with_fallback(driver, [
# #                 (By.CSS_SELECTOR, "article.html-content"),     # A: The main text body
# #                 (By.XPATH, "//meta[@property='og:description']"),# B: Meta description
# #                 (By.CSS_SELECTOR, "div.description")           # C: Generic div
# #             ], "text")
# #             if not description:
# #                 try: description = driver.find_element(By.XPATH, "//meta[@property='og:description']").get_attribute("content")
# #                 except: description = "A high-quality 3D printable model."

# #             # === EXTRACT GALLERY IMAGES (Strategies A -> B) ===
# #             gallery = []
# #             try:
# #                 # Find all thumbnail images
# #                 thumb_imgs = driver.find_elements(By.CSS_SELECTOR, "img[src*='media.printables.com']")
# #                 for img in thumb_imgs:
# #                     src = img.get_attribute("src")
# #                     if src and src not in gallery:
# #                         gallery.append(src)
# #             except: pass
# #             if not gallery: gallery = [main_image] # Fallback to just the main image

# #             # === EXTRACT REVIEWS/COMMENTS (Strategies A -> B) ===
# #             reviews = []
# #             try:
# #                 # Attempt to find comment blocks
# #                 comments = driver.find_elements(By.CSS_SELECTOR, "div.comment-body")[:2]
# #                 for c in comments:
# #                     reviews.append({
# #                         "author": "Verified Maker",
# #                         "rating": 5,
# #                         "date": datetime.today().strftime('%Y-%m-%d'),
# #                         "text": c.text.strip()[:100] + "..."
# #                     })
# #             except: pass
            
# #             # Fallback Mock Review to satisfy JSON structure
# #             if not reviews:
# #                 reviews = [{
# #                     "author": "PrintMaster99",
# #                     "rating": 5,
# #                     "date": "2026-03-08",
# #                     "text": "Printed perfectly without any supports! Highly recommend."
# #                 }]

# #             # === BUILD THE PRODUCT JSON OBJECT ===
# #             product = {
# #                 "id": idx + 1,
# #                 "category_id": 1,
# #                 "name": title.replace(" - 3D model by ", "").strip(),
# #                 "price": random.choice([499, 899, 1299, 1500]), # Mocked ecommerce price
# #                 "image_url": main_image,
# #                 "is_featured": idx == 0,
# #                 "is_best_seller": random.choice([True, False]),
# #                 "description": description[:300] + "...", # Truncate for clean JSON
# #                 "specs": {
# #                     "material": "PLA / PETG",
# #                     "supports": "Check description",
# #                     "print_time": "Varies"
# #                 },
# #                 "gallery": gallery[:4], # Keep top 4 images
# #                 "rating": round(random.uniform(4.2, 5.0), 1),
# #                 "reviews_count": random.randint(5, 50),
# #                 "reviews": reviews
# #             }
            
# #             final_data["products"].append(product)
# #             print(f"   -> Captured: {product['name'][:30]}... | Img: {product['image_url'][:30]}...")

# #         # 3. Save Final Formatting
# #         with open("ecommerce_models.json", "w", encoding="utf-8") as f:
# #             json.dump(final_data, f, indent=2, ensure_ascii=False)
            
# #         print("\n✅ Done! Check ecommerce_models.json for the complete structured data.")

# #     except Exception as e:
# #         print(f"A critical error occurred: {e}")
# #     finally:
# #         try:
# #             driver.quit()
# #         except:
# #             pass # Ignore WinError 6

# # if __name__ == "__main__":
# #     scrape_full_ecommerce_data()


# import undetected_chromedriver as uc
# from selenium.webdriver.common.by import By
# import json
# import time
# import random
# import os
# import requests
# from datetime import datetime

# # --- HELPER: FALLBACK SCRAPER ---
# def get_with_fallback(driver, strategies, extract_attribute="text"):
#     for by_type, selector in strategies:
#         try:
#             element = driver.find_element(by_type, selector)
#             if extract_attribute == "text":
#                 return element.text.strip()
#             else:
#                 return element.get_attribute(extract_attribute)
#         except Exception:
#             continue
#     return None

# # --- HELPER: IMAGE DOWNLOADER (USING BROWSER COOKIES) ---
# def download_image(session, url, folder_path, file_name):
#     """
#     Downloads using a Requests Session that has been injected with 
#     the stealth browser's exact cookies and User-Agent.
#     """
#     if not url or not url.startswith('http'):
#         return url
    
#     try:
#         os.makedirs(folder_path, exist_ok=True)
        
#         ext = url.split('?')[0].split('.')[-1]
#         if ext.lower() not in ['png', 'jpg', 'jpeg', 'webp', 'gif']:
#             ext = 'jpg'
            
#         file_path = os.path.join(folder_path, f"{file_name}.{ext}")
        
#         # Download using the authenticated session
#         response = session.get(url, stream=True, timeout=15)
        
#         if response.status_code == 200:
#             with open(file_path, 'wb') as f:
#                 for chunk in response.iter_content(1024):
#                     f.write(chunk)
#             return file_path.replace("\\", "/")
#         else:
#             print(f"      [!] Failed to download {file_name}: HTTP {response.status_code}")
#             return url 
            
#     except Exception as e:
#         print(f"      [!] Error downloading {file_name}: {e}")
#         return url


# # --- MAIN PIPELINE ---
# def scrape_full_ecommerce_data():
#     options = uc.ChromeOptions()
#     options.add_argument('--window-size=1920,1080')
    
#     print("Launching stealth browser...")
#     driver = uc.Chrome(options=options, version_main=145)
    
#     base_img_dir = "assets_images"

#     # Using reliable placeholder URLs for the static mock data
#     final_data = {
#         "carousel_images": [
#             {
#                 "id": 1,
#                 "image_url": "https://images.unsplash.com/photo-1581092160562-40aa08e78837?auto=format&fit=crop&w=1600&q=80",
#                 "display_order": 1
#             }
#         ],
#         "categories": [
#             {
#                 "id": 1,
#                 "name": "3D Printable Models & Tools",
#                 "image_url": "https://images.unsplash.com/photo-1581092335397-9583eb92d232?auto=format&fit=crop&w=400&q=80"
#             }
#         ],
#         "products": []
#     }

#     try:
#         # --- STEP 1: Pass Cloudflare and establish trust ---
#         print("\nStep 1: Fetching homepage to pass Cloudflare...")
#         driver.get("https://www.printables.com/model")
#         time.sleep(8) # Wait for Cloudflare challenge to clear
        
#         driver.execute_script("window.scrollTo(0, 1000);")
#         time.sleep(3)

#         # --- STEP 2: Clone the browser's identity to Python Requests ---
#         print("Cloning browser security tokens to downloader...")
#         dl_session = requests.Session()
        
#         # Copy User-Agent
#         user_agent = driver.execute_script("return navigator.userAgent;")
#         dl_session.headers.update({
#             "User-Agent": user_agent,
#             "Referer": "https://www.printables.com/",
#             "Accept": "image/avif,image/webp,image/apng,image/*,*/*;q=0.8"
#         })
        
#         # Copy Cookies
#         for cookie in driver.get_cookies():
#             dl_session.cookies.set(cookie['name'], cookie['value'])

#         # Download Carousel & Category Images with the new session
#         print("Downloading Carousel & Category Images...")
#         banner_path = f"{base_img_dir}/banners"
#         final_data["carousel_images"][0]["image_url"] = download_image(dl_session, final_data["carousel_images"][0]["image_url"], banner_path, "main_banner_1")
        
#         cat_path = f"{base_img_dir}/categories"
#         final_data["categories"][0]["image_url"] = download_image(dl_session, final_data["categories"][0]["image_url"], cat_path, "category_1")

#         # --- STEP 3: Get the model links ---
#         links = driver.find_elements(By.XPATH, "//a[contains(@href, '/model/')]")
#         model_urls = []
#         for link in links:
#             url = link.get_attribute("href")
#             if url and url not in model_urls:
#                 model_urls.append(url)
        
#         model_urls = model_urls[:5] 
#         print(f"Found links. Proceeding to deep-scrape and download {len(model_urls)} models...")

#         # --- STEP 4: Visit each link and extract deep data ---
#         for idx, url in enumerate(model_urls):
#             model_id = idx + 1
#             print(f"\nScraping [{model_id}/{len(model_urls)}]: {url}")
#             driver.get(url)
#             time.sleep(random.uniform(5, 8)) # Be human
            
#             model_folder = f"{base_img_dir}/model_{model_id}"
            
#             # --- Extract Data ---
#             title = get_with_fallback(driver, [(By.TAG_NAME, "h1"), (By.CSS_SELECTOR, "detail-header h2")], "text")
#             if not title: title = f"Unknown Product {model_id}"

#             main_image_url = get_with_fallback(driver, [(By.XPATH, "//meta[@property='og:image']"), (By.CSS_SELECTOR, "img.w-full.h-full.object-contain")], "content")
#             if not main_image_url or "http" not in main_image_url:
#                 main_image_url = get_with_fallback(driver, [(By.CSS_SELECTOR, "img[src*='media.printables.com']")], "src")

#             description = get_with_fallback(driver, [(By.CSS_SELECTOR, "article.html-content"), (By.XPATH, "//meta[@property='og:description']")], "text")
#             if not description: description = "A high-quality 3D printable model."

#             gallery_urls = []
#             try:
#                 thumb_imgs = driver.find_elements(By.CSS_SELECTOR, "img[src*='media.printables.com']")
#                 for img in thumb_imgs:
#                     src = img.get_attribute("src")
#                     if src and src not in gallery_urls: gallery_urls.append(src)
#             except: pass
#             if not gallery_urls: gallery_urls = [main_image_url]

#             reviews = []
#             try:
#                 comments = driver.find_elements(By.CSS_SELECTOR, "div.comment-body")[:2]
#                 for c in comments:
#                     reviews.append({"author": "Verified Maker", "rating": 5, "date": datetime.today().strftime('%Y-%m-%d'), "text": c.text.strip()[:100] + "..."})
#             except: pass
#             if not reviews:
#                 reviews = [{"author": "PrintMaster", "rating": 5, "date": "2026-03-08", "text": "Printed perfectly! Highly recommend."}]

#             # --- Download Images ---
#             print("   -> Downloading images...")
#             local_main_image = download_image(dl_session, main_image_url, model_folder, f"model_{model_id}_main_img")
            
#             local_gallery = []
#             for g_idx, g_url in enumerate(gallery_urls[:4]): 
#                 g_img_id = g_idx + 1
#                 local_path = download_image(dl_session, g_url, model_folder, f"model_{model_id}_gallery_{g_img_id}")
#                 local_gallery.append(local_path)

#             # --- Build JSON ---
#             product = {
#                 "id": model_id,
#                 "category_id": 1,
#                 "name": title.replace(" - 3D model by ", "").strip(),
#                 "price": random.choice([499, 899, 1299, 1500]),
#                 "image_url": local_main_image,
#                 "is_featured": idx == 0,
#                 "is_best_seller": random.choice([True, False]),
#                 "description": description[:300] + "...",
#                 "specs": {"material": "PLA / PETG", "supports": "Check description", "print_time": "Varies"},
#                 "gallery": local_gallery,
#                 "rating": round(random.uniform(4.2, 5.0), 1),
#                 "reviews_count": random.randint(5, 50),
#                 "reviews": reviews
#             }
            
#             final_data["products"].append(product)
#             print(f"   ✅ Done: {product['name'][:30]}...")

#         # --- STEP 5: Save JSON ---
#         with open("ecommerce_models.json", "w", encoding="utf-8") as f:
#             json.dump(final_data, f, indent=2, ensure_ascii=False)
            
#         print("\n🎉 Scraping and downloading finished!")

#     except Exception as e:
#         print(f"A critical error occurred: {e}")
#     finally:
#         try:
#             driver.quit()
#         except:
#             pass

# if __name__ == "__main__":
#     scrape_full_ecommerce_data()



import undetected_chromedriver as uc
from selenium.webdriver.common.by import By
import json
import time
import random
import os
import requests
from datetime import datetime

# --- SETTINGS ---
# Change this number to download more or fewer models per run!
TARGET_MODELS_TO_SCRAPE = 10 
JSON_FILE_NAME = "ecommerce_models.json"
BASE_IMG_DIR = "assets_images"

# --- HELPER: FALLBACK SCRAPER ---
def get_with_fallback(driver, strategies, extract_attribute="text"):
    for by_type, selector in strategies:
        try:
            element = driver.find_element(by_type, selector)
            if extract_attribute == "text":
                return element.text.strip()
            else:
                return element.get_attribute(extract_attribute)
        except Exception:
            continue
    return None

# --- HELPER: IMAGE DOWNLOADER (USING BROWSER COOKIES) ---
def download_image(session, url, folder_path, file_name):
    if not url or not url.startswith('http'):
        return url
    
    try:
        os.makedirs(folder_path, exist_ok=True)
        ext = url.split('?')[0].split('.')[-1]
        if ext.lower() not in ['png', 'jpg', 'jpeg', 'webp', 'gif']:
            ext = 'jpg'
            
        file_path = os.path.join(folder_path, f"{file_name}.{ext}")
        
        response = session.get(url, stream=True, timeout=15)
        
        if response.status_code == 200:
            with open(file_path, 'wb') as f:
                for chunk in response.iter_content(1024):
                    f.write(chunk)
            return file_path.replace("\\", "/")
        else:
            print(f"      [!] Failed to download {file_name}: HTTP {response.status_code}")
            return url 
            
    except Exception as e:
        print(f"      [!] Error downloading {file_name}: {e}")
        return url


# --- MAIN PIPELINE ---
def scrape_full_ecommerce_data():
    options = uc.ChromeOptions()
    options.add_argument('--window-size=1920,1080')
    
    print("Launching stealth browser...")
    driver = uc.Chrome(options=options, version_main=145)
    
    # --- RESUME LOGIC: Check if we already have data ---
    existing_urls = []
    start_id = 0
    
    if os.path.exists(JSON_FILE_NAME):
        print(f"Found existing {JSON_FILE_NAME}. Loading data to resume...")
        with open(JSON_FILE_NAME, "r", encoding="utf-8") as f:
            final_data = json.load(f)
            
        # Get all previously scraped URLs so we don't duplicate
        existing_urls = [p.get("source_url") for p in final_data.get("products", [])]
        
        # Find the highest ID to continue from there
        if final_data.get("products"):
            start_id = max([p.get("id", 0) for p in final_data.get("products")])
            
        print(f"Loaded {len(existing_urls)} existing models. Starting from ID {start_id + 1}.")
    else:
        print(f"No existing JSON found. Creating fresh structure...")
        final_data = {
            "carousel_images": [
                {
                    "id": 1,
                    "image_url": "https://images.unsplash.com/photo-1581092160562-40aa08e78837?auto=format&fit=crop&w=1600&q=80",
                    "display_order": 1
                }
            ],
            "categories": [
                {
                    "id": 1,
                    "name": "3D Printable Models & Tools",
                    "image_url": "https://images.unsplash.com/photo-1581092335397-9583eb92d232?auto=format&fit=crop&w=400&q=80"
                }
            ],
            "products": []
        }

    try:
        # --- STEP 1: Pass Cloudflare and establish trust ---
        print("\nStep 1: Fetching homepage to pass Cloudflare...")
        driver.get("https://www.printables.com/model")
        time.sleep(8) # Wait for Cloudflare challenge to clear

        # --- STEP 2: Clone the browser's identity to Python Requests ---
        dl_session = requests.Session()
        user_agent = driver.execute_script("return navigator.userAgent;")
        dl_session.headers.update({
            "User-Agent": user_agent,
            "Referer": "https://www.printables.com/",
            "Accept": "image/avif,image/webp,image/apng,image/*,*/*;q=0.8"
        })
        for cookie in driver.get_cookies():
            dl_session.cookies.set(cookie['name'], cookie['value'])

        # Download static assets ONLY if it's a fresh run
        if start_id == 0:
            print("Downloading Carousel & Category Images...")
            banner_path = f"{BASE_IMG_DIR}/banners"
            final_data["carousel_images"][0]["image_url"] = download_image(dl_session, final_data["carousel_images"][0]["image_url"], banner_path, "main_banner_1")
            
            cat_path = f"{BASE_IMG_DIR}/categories"
            final_data["categories"][0]["image_url"] = download_image(dl_session, final_data["categories"][0]["image_url"], cat_path, "category_1")

        # --- STEP 3: Get the model links ---
        print("\nStep 2: Scrolling to find new models...")
        model_urls = []
        scroll_attempts = 0
        
        # Keep scrolling until we find enough NEW links
        while len(model_urls) < TARGET_MODELS_TO_SCRAPE and scroll_attempts < 15:
            driver.execute_script("window.scrollTo(0, document.body.scrollHeight);")
            time.sleep(3)
            links = driver.find_elements(By.XPATH, "//a[contains(@href, '/model/')]")
            
            for link in links:
                url = link.get_attribute("href")
                # Add it only if it's not in the JSON already, and not in our current list
                if url and url not in existing_urls and url not in model_urls:
                    model_urls.append(url)
            
            scroll_attempts += 1
            print(f"  Found {len(model_urls)} new links so far...")
            
        # Enforce exact limit
        model_urls = model_urls[:TARGET_MODELS_TO_SCRAPE] 
        print(f"Successfully gathered {len(model_urls)} fresh models to scrape.")

        # --- STEP 4: Visit each link and extract deep data ---
        for idx, url in enumerate(model_urls):
            model_id = start_id + idx + 1
            print(f"\nScraping [{idx + 1}/{len(model_urls)}] | ID {model_id} | {url}")
            driver.get(url)
            
            # --- Extract Data ---
            title = get_with_fallback(driver, [(By.TAG_NAME, "h1"), (By.CSS_SELECTOR, "detail-header h2")], "text")
            if not title: title = f"Unknown Product {model_id}"

            main_image_url = get_with_fallback(driver, [(By.XPATH, "//meta[@property='og:image']"), (By.CSS_SELECTOR, "img.w-full.h-full.object-contain")], "content")
            if not main_image_url or "http" not in main_image_url:
                main_image_url = get_with_fallback(driver, [(By.CSS_SELECTOR, "img[src*='media.printables.com']")], "src")

            description = get_with_fallback(driver, [(By.CSS_SELECTOR, "article.html-content"), (By.XPATH, "//meta[@property='og:description']")], "text")
            if not description: description = "A high-quality 3D printable model."

            gallery_urls = []
            try:
                thumb_imgs = driver.find_elements(By.CSS_SELECTOR, "img[src*='media.printables.com']")
                for img in thumb_imgs:
                    src = img.get_attribute("src")
                    if src and src not in gallery_urls: gallery_urls.append(src)
            except: pass
            if not gallery_urls: gallery_urls = [main_image_url]

            reviews = []
            try:
                comments = driver.find_elements(By.CSS_SELECTOR, "div.comment-body")[:2]
                for c in comments:
                    reviews.append({"author": "Verified Maker", "rating": 5, "date": datetime.today().strftime('%Y-%m-%d'), "text": c.text.strip()[:100] + "..."})
            except: pass
            if not reviews:
                reviews = [{"author": "PrintMaster", "rating": 5, "date": "2026-03-08", "text": "Printed perfectly! Highly recommend."}]

            # --- Download Images ---
            print("   -> Downloading images...")
            model_folder = f"{BASE_IMG_DIR}/model_{model_id}"
            
            local_main_image = download_image(dl_session, main_image_url, model_folder, f"model_{model_id}_main_img")
            
            local_gallery = []
            for g_idx, g_url in enumerate(gallery_urls[:4]): 
                g_img_id = g_idx + 1
                local_path = download_image(dl_session, g_url, model_folder, f"model_{model_id}_gallery_{g_img_id}")
                local_gallery.append(local_path)

            # --- Build JSON Object ---
            product = {
                "id": model_id,
                "category_id": 1,
                "name": title.replace(" - 3D model by ", "").strip(),
                "price": random.choice([499, 899, 1299, 1500]),
                "image_url": local_main_image,
                "is_featured": idx == 0, # Feature the first item of every run
                "is_best_seller": random.choice([True, False]),
                "description": description[:300] + "...",
                "specs": {"material": "PLA / PETG", "supports": "Check description", "print_time": "Varies"},
                "gallery": local_gallery,
                "rating": round(random.uniform(4.2, 5.0), 1),
                "reviews_count": random.randint(5, 50),
                "reviews": reviews,
                "source_url": url # Crucial for preventing duplicates on the next run
            }
            
            final_data["products"].append(product)
            print(f"   ✅ Done: {product['name'][:30]}...")

            # --- INCREMENTAL SAVE ---
            # Save the file immediately after each model. If the script crashes, you keep everything up to this point.
            with open(JSON_FILE_NAME, "w", encoding="utf-8") as f:
                json.dump(final_data, f, indent=2, ensure_ascii=False)

            # --- ANTI-BAN DELAY ---
            if idx < len(model_urls) - 1:
                delay = random.uniform(12.0, 20.0)
                print(f"   ⏳ Sleeping for {delay:.1f} seconds to protect IP address...")
                time.sleep(delay)

        print("\n🎉 Scraping and downloading finished perfectly!")

    except Exception as e:
        print(f"A critical error occurred: {e}")
    finally:
        try:
            driver.quit()
        except:
            pass

if __name__ == "__main__":
    scrape_full_ecommerce_data()