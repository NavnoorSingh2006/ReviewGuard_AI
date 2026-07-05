"""
demo_data.py — Sample Review Data for Demonstration
====================================================

This module provides realistic sample reviews for testing and
demonstration purposes. Used when live scraping is unavailable
(e.g., when Amazon/Yelp blocks automated requests).

The sample data includes a mix of:
  - Genuine detailed reviews (various star ratings)
  - Short suspicious reviews
  - Spam keyword reviews
  - All-caps reviews
  - Duplicate/copied reviews
  - Bot-like repetitive reviews
  - High-sentiment low-content reviews

This allows the app to demonstrate its detection capabilities
reliably during presentations and testing.
"""

import pandas as pd


def get_demo_reviews():
    """
    Generate a DataFrame of ~30 realistic sample reviews.
    
    Returns a mix of genuine and fake reviews to demonstrate
    the full range of detection capabilities.
    
    Returns:
        tuple: (DataFrame with reviews, product_name string)
    """
    product_name = "SoundPro X500 Wireless Noise-Cancelling Headphones"

    reviews = [
        # ─── GENUINE DETAILED REVIEWS ────────────────────────

        {
            'reviewer_name': 'Sarah M.',
            'rating': 4.0,
            'review_title': 'Good quality, minor comfort issues',
            'review_text': (
                'I have been using these headphones for about three weeks now. '
                'The sound quality is really impressive for the price point. '
                'Bass is deep without being muddy, and the mids are clear enough '
                'for vocal-heavy music. My only complaint is that after about 2 hours '
                'of continuous use, they start to feel a bit tight around my ears. '
                'The Bluetooth connection has been solid with both my iPhone and laptop. '
                'Battery life is close to what they advertise, getting about 28 hours '
                'on a single charge. Overall a good purchase for the money.'
            ),
            'date': '2024-01-15',
            'verified_purchase': True,
            'helpful_count': 23
        },
        {
            'reviewer_name': 'Michael R.',
            'rating': 5.0,
            'review_title': 'Exceeded my expectations',
            'review_text': (
                'Coming from a pair of Sony WH-1000XM4s that broke after two years, '
                'I was skeptical about trying a lesser known brand. But these genuinely '
                'surprised me. The noise cancellation is not quite Sony level, but it '
                'blocks out most office noise and airplane hum. Sound profile is warm '
                'and balanced. The app lets you customize the EQ which is nice. Build '
                'quality feels solid, the hinges are metal not plastic. Case is compact. '
                'My only nitpick would be the touch controls on the ear cups are a bit '
                'too sensitive sometimes. But at this price, I have zero regrets.'
            ),
            'date': '2024-02-03',
            'verified_purchase': True,
            'helpful_count': 45
        },
        {
            'reviewer_name': 'Jennifer L.',
            'rating': 3.0,
            'review_title': 'Decent but not perfect',
            'review_text': (
                'These headphones are okay for everyday use. Sound quality is decent, '
                'about what you would expect in this price range. However, I found the '
                'noise cancellation to be mediocre at best. It reduces some background '
                'noise but does not come close to premium brands. The comfort is fine '
                'for short sessions but they get warm after a while. Bluetooth range '
                'is good, works from across my apartment. The microphone quality for '
                'calls is average, people say I sound a bit distant. For the price, '
                'they are acceptable but nothing special.'
            ),
            'date': '2024-01-28',
            'verified_purchase': True,
            'helpful_count': 18
        },
        {
            'reviewer_name': 'David K.',
            'rating': 2.0,
            'review_title': 'Disappointed after a month',
            'review_text': (
                'Started off great but after about a month the left ear cup started '
                'producing a slight buzzing sound at higher volumes. The padding also '
                'started peeling on one side. Customer support was slow to respond. '
                'Noise cancellation is weaker than advertised. They are comfortable '
                'though and the battery lasts forever. Just wish the build quality '
                'matched the sound quality. Would not buy again at this price.'
            ),
            'date': '2024-03-10',
            'verified_purchase': True,
            'helpful_count': 31
        },
        {
            'reviewer_name': 'Amanda T.',
            'rating': 4.0,
            'review_title': 'Great for the gym',
            'review_text': (
                'I mainly use these at the gym and for running. They stay on my head '
                'surprisingly well during workouts. The sweat resistance seems to hold '
                'up, been using them for two months with no issues. Sound is punchy '
                'with good bass for workout music. They are a bit bulky for running '
                'outdoors but fine for the treadmill. Quick charge feature is clutch, '
                '10 minutes gives you about 3 hours. Solid buy for fitness use.'
            ),
            'date': '2024-02-20',
            'verified_purchase': True,
            'helpful_count': 12
        },
        {
            'reviewer_name': 'Robert H.',
            'rating': 1.0,
            'review_title': 'Broke after two weeks',
            'review_text': (
                'The right hinge snapped after just two weeks of normal use. I was '
                'just taking them off my head like I do with any headphones. The sound '
                'was fine while they lasted but clearly the build quality is cheap '
                'plastic that cannot handle daily use. Very disappointed. Returning them.'
            ),
            'date': '2024-04-05',
            'verified_purchase': True,
            'helpful_count': 42
        },
        {
            'reviewer_name': 'Emily C.',
            'rating': 5.0,
            'review_title': 'Best purchase this year',
            'review_text': (
                'I work from home and take calls all day. These headphones have been '
                'a game changer. The noise cancellation blocks out my kids playing '
                'downstairs, the microphone is clear enough for Zoom calls, and they '
                'are comfortable enough to wear for 6-8 hours. The transparency mode '
                'is useful when I need to quickly hear what is going on around me. '
                'Battery easily lasts me through the work week with moderate use. '
                'Sound quality is excellent for music and podcasts alike. Worth every penny.'
            ),
            'date': '2024-01-22',
            'verified_purchase': True,
            'helpful_count': 67
        },
        {
            'reviewer_name': 'Chris P.',
            'rating': 3.0,
            'review_title': 'Mixed feelings',
            'review_text': (
                'The sound is good. The comfort is okay. The ANC works sometimes. '
                'But the Bluetooth keeps disconnecting from my Android phone randomly. '
                'I have tried resetting and re-pairing multiple times. When they work, '
                'they are great. But the connectivity issues make them frustrating. '
                'Hoping a firmware update fixes this.'
            ),
            'date': '2024-03-18',
            'verified_purchase': True,
            'helpful_count': 9
        },

        # ─── SUSPICIOUS SHORT REVIEWS ────────────────────────

        {
            'reviewer_name': 'Alex J.',
            'rating': 5.0,
            'review_title': 'Amazing!',
            'review_text': 'Amazing product!!! Love it so much!!!',
            'date': '2024-02-14',
            'verified_purchase': False,
            'helpful_count': 0
        },
        {
            'reviewer_name': 'User2847',
            'rating': 5.0,
            'review_title': 'Great',
            'review_text': 'Great great great product!',
            'date': '2024-02-15',
            'verified_purchase': False,
            'helpful_count': 0
        },
        {
            'reviewer_name': 'BuyerXYZ',
            'rating': 5.0,
            'review_title': 'Best',
            'review_text': 'Best ever!!!',
            'date': '2024-02-15',
            'verified_purchase': False,
            'helpful_count': 0
        },

        # ─── SPAM KEYWORD REVIEWS ────────────────────────────

        {
            'reviewer_name': 'Happy Customer',
            'rating': 5.0,
            'review_title': 'Life changing product!',
            'review_text': (
                'This is the best product I have ever bought! Highly recommended '
                'to everyone! Life changing experience! Amazing product! Must buy! '
                'Best ever! You will not regret it! Amazing amazing amazing!'
            ),
            'date': '2024-03-01',
            'verified_purchase': False,
            'helpful_count': 1
        },
        {
            'reviewer_name': 'Satisfied Buyer',
            'rating': 5.0,
            'review_title': 'MUST BUY!!!',
            'review_text': (
                'HIGHLY RECOMMENDED!!! Best product on the market! Life changing! '
                'Amazing quality! Everyone should buy this! Best ever! '
                'You will love it! Trust me! Best purchase ever!'
            ),
            'date': '2024-03-02',
            'verified_purchase': False,
            'helpful_count': 0
        },
        {
            'reviewer_name': 'ProductFan99',
            'rating': 5.0,
            'review_title': 'Cannot live without this',
            'review_text': (
                'Best product! Amazing product! Highly recommended product! '
                'Life changing product! Must buy product! Greatest product! '
                'Perfect product! Wonderful product! Excellent product!'
            ),
            'date': '2024-03-03',
            'verified_purchase': False,
            'helpful_count': 0
        },

        # ─── ALL CAPS REVIEWS ────────────────────────────────

        {
            'reviewer_name': 'JOHN D',
            'rating': 5.0,
            'review_title': 'INCREDIBLE',
            'review_text': (
                'THESE HEADPHONES ARE ABSOLUTELY INCREDIBLE I LOVE THEM SO MUCH '
                'EVERYONE SHOULD BUY THESE RIGHT NOW THEY ARE THE BEST HEADPHONES '
                'I HAVE EVER OWNED IN MY ENTIRE LIFE JUST BUY THEM'
            ),
            'date': '2024-02-28',
            'verified_purchase': False,
            'helpful_count': 0
        },

        # ─── DUPLICATE / COPIED REVIEWS ─────────────────────

        {
            'reviewer_name': 'Mark W.',
            'rating': 5.0,
            'review_title': 'Perfect headphones',
            'review_text': (
                'These headphones deliver exceptional sound quality with deep bass '
                'and crystal clear highs. The noise cancellation is top notch and '
                'the battery life is amazing. Highly recommend to anyone looking '
                'for premium headphones at an affordable price.'
            ),
            'date': '2024-03-05',
            'verified_purchase': False,
            'helpful_count': 2
        },
        {
            'reviewer_name': 'Lisa N.',
            'rating': 5.0,
            'review_title': 'Perfect headphones',
            'review_text': (
                'These headphones deliver exceptional sound quality with deep bass '
                'and crystal clear highs. The noise cancellation is top notch and '
                'the battery life is amazing. Highly recommend to anyone looking '
                'for premium headphones at an affordable price.'
            ),
            'date': '2024-03-06',
            'verified_purchase': False,
            'helpful_count': 1
        },
        {
            'reviewer_name': 'Tom B.',
            'rating': 5.0,
            'review_title': 'Perfect headphones!',
            'review_text': (
                'These headphones deliver exceptional sound quality with deep bass '
                'and crystal clear highs. The noise cancellation is top notch and '
                'the battery life is amazing. Highly recommend to anyone looking '
                'for premium headphones at an affordable price.'
            ),
            'date': '2024-03-07',
            'verified_purchase': False,
            'helpful_count': 0
        },

        # ─── BOT-LIKE REPETITIVE REVIEWS ─────────────────────

        {
            'reviewer_name': 'ReviewBot1',
            'rating': 5.0,
            'review_title': 'Good product',
            'review_text': 'good good good good good good good good product',
            'date': '2024-04-01',
            'verified_purchase': False,
            'helpful_count': 0
        },
        {
            'reviewer_name': 'ReviewBot2',
            'rating': 5.0,
            'review_title': 'Nice nice nice',
            'review_text': 'nice nice nice nice nice nice nice nice',
            'date': '2024-04-01',
            'verified_purchase': False,
            'helpful_count': 0
        },

        # ─── HIGH SENTIMENT + LOW CONTENT ────────────────────

        {
            'reviewer_name': 'StacyK',
            'rating': 5.0,
            'review_title': 'Love love love',
            'review_text': 'I absolutely love this product! So perfect! So wonderful! So amazing!',
            'date': '2024-03-15',
            'verified_purchase': False,
            'helpful_count': 0
        },
        {
            'reviewer_name': 'QuickBuyer',
            'rating': 5.0,
            'review_title': 'Perfect!!!!',
            'review_text': 'Perfect!!!!! Absolutely perfect!!!!! The best!!!!! Amazing!!!!!',
            'date': '2024-03-16',
            'verified_purchase': False,
            'helpful_count': 0
        },

        # ─── MORE GENUINE REVIEWS (varied ratings) ───────────

        {
            'reviewer_name': 'Patrick O.',
            'rating': 4.0,
            'review_title': 'Solid everyday headphones',
            'review_text': (
                'Nothing fancy but they do what they need to do well. Sound is '
                'balanced, comfort is good for medium sessions, and they fold up '
                'nicely for my commute bag. The case could be better quality but '
                'it protects them fine. Good value for money.'
            ),
            'date': '2024-02-10',
            'verified_purchase': True,
            'helpful_count': 8
        },
        {
            'reviewer_name': 'Nina S.',
            'rating': 2.0,
            'review_title': 'Not what I expected',
            'review_text': (
                'I was hoping these would be better given the reviews. The sound '
                'is too bass heavy for my taste and the EQ app is clunky and hard '
                'to use. ANC introduces a slight hiss that bothers me in quiet rooms. '
                'They are comfortable though, I will give them that. Might return.'
            ),
            'date': '2024-04-12',
            'verified_purchase': True,
            'helpful_count': 15
        },
        {
            'reviewer_name': 'George F.',
            'rating': 3.0,
            'review_title': 'Average at best',
            'review_text': (
                'For the price these are fine. Do not expect miracles. Sound is '
                'acceptable, noise cancellation is weak, but the battery life is '
                'genuinely impressive. They look nice too. Just do not compare '
                'them to Sony or Bose and you will be okay.'
            ),
            'date': '2024-03-25',
            'verified_purchase': True,
            'helpful_count': 11
        },
        {
            'reviewer_name': 'Rachel D.',
            'rating': 5.0,
            'review_title': 'Perfect gift',
            'review_text': (
                'Bought these as a birthday gift for my husband. He uses them '
                'every single day for work calls and music. He says the sound is '
                'great and he appreciates the long battery life. The packaging '
                'was premium which made it feel like a proper gift. He is very happy.'
            ),
            'date': '2024-01-30',
            'verified_purchase': True,
            'helpful_count': 5
        },
        {
            'reviewer_name': 'Kevin W.',
            'rating': 4.0,
            'review_title': 'Good for gaming',
            'review_text': (
                'Using these primarily for PC gaming. Low latency mode works well, '
                'no noticeable delay. Soundstage is decent for closed back headphones, '
                'can hear directional audio in FPS games. Microphone is usable for '
                'Discord but not great. Comfortable for long gaming sessions. '
                'Wish they had a wired mode with better audio quality.'
            ),
            'date': '2024-02-25',
            'verified_purchase': True,
            'helpful_count': 19
        },
        {
            'reviewer_name': 'Maria G.',
            'rating': 1.0,
            'review_title': 'Terrible customer service',
            'review_text': (
                'Product arrived with a defective left ear cup that produced no sound. '
                'Contacted customer support and waited 3 weeks for a response. They '
                'asked me to ship it back at my own cost for a replacement. That is '
                'not acceptable for a product that arrived broken. Save your money '
                'and buy from a company that stands behind their products.'
            ),
            'date': '2024-04-20',
            'verified_purchase': True,
            'helpful_count': 56
        },

        # ─── MORE SUSPICIOUS REVIEWS ─────────────────────────

        {
            'reviewer_name': 'FiveStarFan',
            'rating': 5.0,
            'review_title': 'Best headphones ever made',
            'review_text': (
                'Best ever! Best headphones! Best sound! Best price! Best quality! '
                'Best design! Best brand! Best everything! Highly recommended! '
                'Must buy! Do not think twice! Just buy it now!'
            ),
            'date': '2024-04-08',
            'verified_purchase': False,
            'helpful_count': 0
        },
        {
            'reviewer_name': 'TechReviewer',
            'rating': 5.0,
            'review_title': 'WOW',
            'review_text': 'WOW just WOW!! AMAZING!! INCREDIBLE!! MUST HAVE!!',
            'date': '2024-04-09',
            'verified_purchase': False,
            'helpful_count': 0
        },
    ]

    # Convert the list of dictionaries into a Pandas DataFrame
    df = pd.DataFrame(reviews)

    return df, product_name
