from sqlalchemy.orm import Session
from app.models import User, Scenic, TicketType, Order, Review, Announcement, Facility
from app.auth import hash_password
from app.logger import log
from datetime import datetime, timedelta
import random


def seed_data(db: Session):
    if db.query(User).count() > 0:
        admin = db.query(User).filter(User.username == "admin").first()
        if admin:
            from app.auth import verify_password
            if not verify_password("123456", admin.password_hash):
                admin.password_hash = hash_password("123456")
                db.commit()
                log.info("管理员密码已重置为 123456")
        log.info("数据库已有数据，跳过初始化")
        return

    log.info("开始初始化演示数据...")

    admin = User(username="admin", password_hash=hash_password("123456"), nickname="系统管理员", email="admin@scenic.com", phone="13800000001", role="admin", status=1)
    staff1 = User(username="staff01", password_hash=hash_password("123456"), nickname="张工作员", email="staff01@scenic.com", phone="13800000002", role="staff", status=1)
    staff2 = User(username="staff02", password_hash=hash_password("123456"), nickname="李工作员", email="staff02@scenic.com", phone="13800000003", role="staff", status=1)
    visitor1 = User(username="visitor01", password_hash=hash_password("123456"), nickname="王小明", email="wang@example.com", phone="13900000001", role="visitor", status=1)
    visitor2 = User(username="visitor02", password_hash=hash_password("123456"), nickname="刘美丽", email="liu@example.com", phone="13900000002", role="visitor", status=1)
    visitor3 = User(username="visitor03", password_hash=hash_password("123456"), nickname="陈大海", email="chen@example.com", phone="13900000003", role="visitor", status=1)
    db.add_all([admin, staff1, staff2, visitor1, visitor2, visitor3])
    db.commit()
    log.info("用户数据初始化完成")

    scenics_data = [
        Scenic(name="翡翠湖景区", category="自然风光", description="翡翠湖位于景区核心地带，湖水碧绿如翡翠，四周被原始森林环抱。湖面面积约120公顷，最深处达35米。春天百花盛开，夏季凉爽宜人，秋季红叶似火，冬季银装素裹，四季皆有不同美景。湖中有三座小岛，可乘船游览。", location="景区东部核心区域", opening_hours="07:00-19:00", cover_image="/images/scenic/lake.svg", rating=4.8, review_count=0, sort_order=10, status=1),
        Scenic(name="云顶峰", category="自然风光", description="云顶峰海拔2168米，是景区最高峰。山顶常年云雾缭绕，日出时分金光万道，气势磅礴。登山步道全程约6公里，沿途设有三个休息亭和观景平台。山顶建有观景台和祈福钟楼，可俯瞰整个景区全貌。", location="景区北部山区", opening_hours="06:00-17:00", cover_image="/images/scenic/mountain.svg", rating=4.9, review_count=0, sort_order=9, status=1),
        Scenic(name="古城墙遗址", category="历史古迹", description="古城墙始建于明代洪武年间，距今已有600余年历史。现存城墙全长2.8公里，高约8米，墙体由青砖和条石砌筑而成，历经风雨仍巍然屹立。墙面攀附着古老的藤蔓与青苔，诉说着岁月的沧桑。沿城墙步道可登上烽火台远眺，设有历史文化展览馆，展示出土文物与城防史料。", location="景区西部历史区", opening_hours="08:00-18:00", cover_image="/images/scenic/wall.svg", rating=4.7, review_count=0, sort_order=8, status=1),
        Scenic(name="瀑布群景区", category="自然风光", description="瀑布群由大小九条瀑布组成，最大落差达68米，水量充沛时声如雷鸣。其中主瀑布'银河飞瀑'宽约30米，气势恢宏。瀑布下方形成天然深潭，水质清澈见底。周围植被茂密，负氧离子含量极高，是天然的氧吧。", location="景区南部峡谷", opening_hours="07:30-18:30", cover_image="/images/scenic/waterfall.svg", rating=4.6, review_count=0, sort_order=7, status=1),
        Scenic(name="古镇风情街", category="人文景观", description="古镇风情街复原了明清时期的建筑风貌，全长800米，两侧有各类特色商铺、民俗展馆和美食店铺。街内有民间手工艺人现场制作传统工艺品，每逢节假日还会有民俗表演和灯会。是了解当地文化历史的绝佳去处。", location="景区中部商业区", opening_hours="09:00-21:00", cover_image="/images/scenic/town.svg", rating=4.5, review_count=0, sort_order=6, status=1),
        Scenic(name="花海梯田", category="自然风光", description="花海梯田占地约200亩，随季节种植不同花卉。春季油菜花和樱花，夏季薰衣草和向日葵，秋季菊花和格桑花，冬季梅花。梯田层层叠叠，错落有致，配合远山近水，构成一幅绝美的田园画卷。设有多个拍照打卡点。", location="景区东南丘陵区", opening_hours="08:00-18:00", cover_image="/images/scenic/flower.svg", rating=4.7, review_count=0, sort_order=5, status=1),
    ]
    db.add_all(scenics_data)
    db.commit()
    log.info("景点数据初始化完成")

    tickets_data = [
        TicketType(scenic_id=1, name="成人票", price=120, original_price=150, description="翡翠湖景区成人门票，含游船体验", stock=500, daily_limit=300),
        TicketType(scenic_id=1, name="儿童票", price=60, original_price=75, description="翡翠湖景区儿童门票(1.2m-1.5m)", stock=200, daily_limit=100),
        TicketType(scenic_id=1, name="家庭套票", price=280, original_price=375, description="含2张成人票+1张儿童票", stock=100, daily_limit=50),
        TicketType(scenic_id=2, name="成人票", price=80, original_price=100, description="云顶峰登山门票", stock=300, daily_limit=200),
        TicketType(scenic_id=2, name="索道往返票", price=160, original_price=200, description="含门票+索道往返", stock=150, daily_limit=100),
        TicketType(scenic_id=3, name="成人票", price=60, original_price=80, description="古城墙遗址参观门票", stock=400, daily_limit=250),
        TicketType(scenic_id=3, name="深度讲解票", price=128, original_price=160, description="含门票+专业讲解+文物展览馆", stock=50, daily_limit=30),
        TicketType(scenic_id=4, name="成人票", price=90, original_price=120, description="瀑布群景区成人门票", stock=350, daily_limit=200),
        TicketType(scenic_id=4, name="探险套票", price=188, original_price=240, description="含门票+溯溪探险体验", stock=80, daily_limit=40),
        TicketType(scenic_id=5, name="通行票", price=0, original_price=0, description="古镇风情街免费通行", stock=999, daily_limit=999),
        TicketType(scenic_id=5, name="民俗体验票", price=98, original_price=120, description="含手工体验+民俗表演", stock=100, daily_limit=60),
        TicketType(scenic_id=6, name="成人票", price=50, original_price=68, description="花海梯田观光门票", stock=600, daily_limit=400),
        TicketType(scenic_id=6, name="摄影专票", price=128, original_price=168, description="含门票+专业摄影一组", stock=30, daily_limit=15),
    ]
    db.add_all(tickets_data)
    db.commit()
    log.info("票种数据初始化完成")

    now = datetime.now()
    orders_data = []
    order_visitors = [visitor1, visitor2, visitor3]
    scenic_names = ["翡翠湖景区", "云顶峰", "古城墙遗址", "瀑布群景区", "花海梯田"]
    for i in range(15):
        v = order_visitors[i % 3]
        t = tickets_data[i % len(tickets_data)]
        qty = random.randint(1, 3)
        statuses = ["pending", "paid", "used", "paid", "used"]
        order = Order(
            order_no=f"2024{(now - timedelta(days=random.randint(0, 30))).strftime('%m%d%H%M%S')}{random.randint(10000, 99999)}",
            user_id=v.id,
            ticket_type_id=t.id,
            scenic_name=t.scenic.name if t.scenic else scenic_names[i % 5],
            ticket_name=t.name,
            quantity=qty,
            total_price=round(t.price * qty, 2),
            visit_date=(now + timedelta(days=random.randint(1, 30))).strftime("%Y-%m-%d"),
            contact_name=v.nickname,
            contact_phone=v.phone,
            status=statuses[i % 5],
            created_at=now - timedelta(days=random.randint(0, 30))
        )
        orders_data.append(order)
    db.add_all(orders_data)
    db.commit()
    log.info("订单数据初始化完成")

    reviews_data = [
        Review(user_id=visitor1.id, scenic_id=1, rating=5, content="翡翠湖太美了！湖水清澈见底，游船体验非常棒。推荐傍晚去，夕阳映在湖面上美不胜收。", created_at=now - timedelta(days=5)),
        Review(user_id=visitor2.id, scenic_id=1, rating=4, content="景色很美，空气清新。就是周末人有点多，建议工作日来。游船师傅很热情，讲解很到位。", created_at=now - timedelta(days=3)),
        Review(user_id=visitor3.id, scenic_id=2, rating=5, content="登上云顶峰真的有一览众山小的感觉！虽然爬山有点累，但到达山顶那一刻所有疲惫都值了。", created_at=now - timedelta(days=7)),
        Review(user_id=visitor1.id, scenic_id=3, rating=5, content="古城墙非常壮观，600年的历史沉淀让人肃然起敬。墙上的藤蔓和青苔特别有韵味，夕阳下拍照绝美。文物展览馆也很值得一看。", created_at=now - timedelta(days=10)),
        Review(user_id=visitor2.id, scenic_id=4, rating=4, content="瀑布很壮观，特别是雨后水量大的时候。溪水冰凉透心，夏天来这里简直是天堂！", created_at=now - timedelta(days=2)),
        Review(user_id=visitor3.id, scenic_id=5, rating=4, content="古镇很有味道，各种小吃很地道。买了一些手工艺品，做工精细。晚上的灯会特别漂亮。", created_at=now - timedelta(days=1)),
        Review(user_id=visitor1.id, scenic_id=6, rating=5, content="花海太浪漫了！各种颜色的花交织在一起，随手一拍就是大片。非常适合情侣和家庭出游。", created_at=now - timedelta(days=4)),
        Review(user_id=visitor2.id, scenic_id=2, rating=5, content="第二次来云顶峰了，这次赶上了日出，金色的阳光洒在云海上，如梦如幻。强烈推荐！", created_at=now - timedelta(days=8)),
    ]
    db.add_all(reviews_data)
    db.commit()
    from sqlalchemy import func as sqlfunc
    for scenic in scenics_data:
        avg_r = db.query(sqlfunc.avg(Review.rating)).filter(Review.scenic_id == scenic.id, Review.status == 1).scalar()
        cnt = db.query(Review).filter(Review.scenic_id == scenic.id, Review.status == 1).count()
        if avg_r:
            scenic.rating = round(float(avg_r), 1)
        scenic.review_count = cnt
    db.commit()
    log.info("评价数据初始化完成")

    announcements_data = [
        Announcement(title="智慧景区全新升级开放公告", content="尊敬的游客朋友们：\n\n我景区经过为期三个月的全面升级改造，现已正式对外开放。本次升级包括：\n\n1. 全新智能导览系统上线\n2. 景区内5G信号全覆盖\n3. 新增多处休息设施和观景平台\n4. 优化游览路线和标识系统\n\n欢迎广大游客前来体验！", category="通知", is_top=True, author_id=admin.id, created_at=now - timedelta(days=1)),
        Announcement(title="五一假期景区限流通知", content="为保障游客游览体验和安全，五一假期期间景区将实行限流措施：\n\n- 每日最大接待量：20000人\n- 请提前通过线上平台预约购票\n- 建议错峰出行，避开上午10点至下午2点的高峰时段\n\n祝您旅途愉快！", category="通知", is_top=True, author_id=admin.id, created_at=now - timedelta(days=3)),
        Announcement(title="云顶峰索道年度检修通知", content="云顶峰索道将于每年3月1日至3月15日进行年度例行检修维护。检修期间索道暂停运行，游客可选择步行登山。\n\n步行路线全程约6公里，预计用时2-3小时。沿途设有休息亭和补给站。\n\n给您带来的不便敬请谅解。", category="公告", author_id=admin.id, created_at=now - timedelta(days=10)),
        Announcement(title="景区志愿者招募启事", content="为提升景区服务品质，现面向社会招募志愿者：\n\n- 招募人数：50人\n- 服务内容：游客引导、咨询服务、环保宣传\n- 服务时间：周末及节假日\n- 福利待遇：免费入园、志愿者证书、纪念品\n\n有意者请致电景区管理处报名。", category="活动", author_id=admin.id, created_at=now - timedelta(days=15)),
        Announcement(title="春季赏花节即将开幕", content="一年一度的春季赏花节将于3月20日盛大开幕！\n\n活动亮点：\n- 百亩花海竞相绽放\n- 花艺展览和插花体验\n- 摄影大赛（奖金丰厚）\n- 特色美食市集\n- 亲子花卉种植活动\n\n活动期间门票8折优惠，欢迎前来赏花！", category="活动", author_id=admin.id, created_at=now - timedelta(days=7)),
    ]
    db.add_all(announcements_data)
    db.commit()
    log.info("公告数据初始化完成")

    facilities_data = [
        Facility(name="东门停车场", type="parking", location="景区东大门外200米", description="可容纳500辆小型车，30辆大巴。配备新能源充电桩20个。", scenic_id=1, status=1),
        Facility(name="西门停车场", type="parking", location="景区西大门外150米", description="可容纳300辆小型车。距古城墙遗址入口最近。", scenic_id=3, status=1),
        Facility(name="翡翠阁中餐厅", type="restaurant", location="翡翠湖畔", description="主营地方特色菜肴，可同时容纳200人就餐。推荐：湖鲜全宴、山珍菌汤。", scenic_id=1, status=1),
        Facility(name="云顶咖啡厅", type="restaurant", location="云顶峰半山腰观景台旁", description="提供咖啡、甜点、简餐。坐拥山景，享受慢时光。", scenic_id=2, status=1),
        Facility(name="古镇美食街", type="restaurant", location="古镇风情街中段", description="汇集当地特色小吃20余种，包括手工糍粑、烤鱼、豆花等传统美食。", scenic_id=5, status=1),
        Facility(name="东区游客中心", type="service", location="景区东大门内", description="提供地图、导览、咨询、轮椅租借、物品寄存等服务。配备母婴室。", scenic_id=1, status=1),
        Facility(name="瀑布区急救站", type="medical", location="瀑布群入口处", description="配备专业急救人员和常用药品，24小时值班。", scenic_id=4, status=1),
        Facility(name="城墙文创店", type="shop", location="古城墙遗址南门", description="供应古城墙主题文创产品、历史书籍、纪念明信片等，支持邮寄服务。", scenic_id=3, status=1),
        Facility(name="花海观景台公厕", type="restroom", location="花海梯田主观景台旁", description="干净整洁，配备无障碍设施。", scenic_id=6, status=1),
        Facility(name="景区纪念品商店", type="shop", location="古镇风情街入口", description="提供景区特色纪念品、手工艺品、明信片等，支持邮寄服务。", scenic_id=5, status=1),
    ]
    db.add_all(facilities_data)
    db.commit()
    log.info("设施数据初始化完成")

    log.info("所有演示数据初始化完成！")
