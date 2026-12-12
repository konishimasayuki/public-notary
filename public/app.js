/* ========= データ ========= */
const SUB={kenpo:'憲法',gyosei:'行政法',minpo:'民法',shoho:'商法・会社法',kiso:'基礎法学',chishiki:'基礎知識'};
const PTS={kenpo:28,gyosei:112,minpo:76,shoho:20,kiso:8,chishiki:56};
const GOAL_H=900, EXAM=new Date(2027,10,14);

/* [id, 科目, 単元, 問題, 正解(1=○,0=×), 解説, 根拠] */
const Q=[
['c1','kenpo','人権','外国人にも、権利の性質上日本国民のみを対象としているものを除き、基本的人権の保障が及ぶ。',1,'判例は「権利の性質」で判断する立場（性質説）。選挙権のように国民だけが対象のものは除かれる。','マクリーン事件'],
['c2','kenpo','人権','法人には、人権の保障は一切及ばない。',0,'判例は、性質上可能なかぎり法人にも人権の規定が適用されるとしている。','八幡製鉄事件'],
['c3','kenpo','統治','天皇の国事に関するすべての行為には、内閣の助言と承認が必要である。',1,'責任を負うのは内閣。天皇は国政に関する権能を有しない。','憲法3条'],
['c4','kenpo','統治','衆議院が解散されたときは、解散の日から40日以内に総選挙を行い、その選挙の日から30日以内に国会を召集しなければならない。',1,'「40日・30日」はセットで覚える。この国会が特別会。','憲法54条1項'],
['c5','kenpo','統治','参議院議員の任期は6年で、3年ごとに議員の半数を改選する。',1,'衆議院議員の任期は4年（解散あり）。','憲法45条・46条'],
['c6','kenpo','統治','法律案は、衆議院で可決し参議院で異なる議決をした場合、衆議院で出席議員の3分の2以上の多数で再び可決したときは法律となる。',1,'「総議員」ではなく「出席議員」の3分の2。ここがひっかけポイント。','憲法59条2項'],
['c7','kenpo','統治','予算は、さきに衆議院に提出しなければならない。',1,'予算の先議権は衆議院。法律案には先議の決まりはない。','憲法60条1項'],
['c8','kenpo','統治','内閣総理大臣は、国会議員の中から国会の議決で指名する。',1,'衆議院議員である必要はない（参議院議員でもよい）。','憲法67条1項'],
['c9','kenpo','統治','国務大臣は、全員が国会議員の中から選ばれなければならない。',0,'国会議員である必要があるのは「過半数」。','憲法68条1項'],
['c10','kenpo','統治','内閣が条約を締結するには、必ず事前に国会の承認を経なければならない。',0,'「事前に、時宜によっては事後に」国会の承認を経る。','憲法73条3号'],
['c11','kenpo','統治','最高裁判所の裁判官は、任命後初めて行われる衆議院議員総選挙の際に、国民審査に付される。',1,'その後10年を経過した後の総選挙の際にも、さらに審査に付される。','憲法79条2項'],
['c12','kenpo','統治','憲法改正は、各議院の総議員の3分の2以上の賛成で国会が発議し、国民投票でその過半数の賛成を必要とする。',1,'こちらは「総議員」。法律案の再可決（出席議員）と対で覚える。','憲法96条1項'],

['g1','gyosei','行政法総論','行政行為に瑕疵があっても、重大かつ明白な瑕疵でない限り、取り消されるまでは有効なものとして扱われる。',1,'これを「公定力」という。重大明白な瑕疵がある行政行為は「無効」。','行政行為の効力'],
['g2','gyosei','行政法総論','不服申立期間や出訴期間が過ぎて不可争力が生じた後は、行政庁も職権で取り消すことはできない。',0,'不可争力は「国民の側から」争えなくなる効力。行政庁が職権で取り消すことはできる。','不可争力'],
['g3','gyosei','行政法総論','行政行為の撤回は、成立当初から瑕疵があった場合に、その効力をさかのぼって失わせるものである。',0,'それは「取消し」。撤回は、成立後の事情で効力を「将来に向かって」失わせるもの。','取消しと撤回'],
['g4','gyosei','行政法総論','法律の委任がなくても、行政機関は国民の権利義務を定める委任命令を制定することができる。',0,'委任命令には法律の委任が必要。委任なしに作れるのは、法律を執行するための執行命令など。','法律による行政の原理'],
['g5','gyosei','行政法総論','通達などの行政規則は、原則として国民を法的に拘束しない。',1,'行政内部のルールにすぎない。国民を拘束するのは法規命令。','行政立法'],
['g6','gyosei','行政法総論','行政代執行の対象となるのは、他人が代わって行うことのできる作為義務（代替的作為義務）である。',1,'建物の除却など。不作為義務や本人しかできない義務は対象外。','行政代執行法2条'],
['g7','gyosei','行政法総論','即時強制は、義務を課す行政行為を前提とせず、直接国民の身体や財産に実力を加えて行政上必要な状態を実現するものである。',1,'急迫の場合に使われる（例：泥酔者の保護）。義務の不履行を前提とする「強制執行」との違いがポイント。','即時強制'],
['g8','gyosei','行政法総論','行政指導は、相手方の任意の協力によってのみ実現されるものである。',1,'行政手続法にも明記されている。強制力はない。','行政手続法32条1項'],

['t1','gyosei','行政手続法','行政庁は、申請に対する処分の審査基準を定め、行政上特別の支障があるときを除き、公にしておかなければならない。',1,'審査基準の設定・公表は「法的義務」。','行政手続法5条'],
['t2','gyosei','行政手続法','申請に対する処分の標準処理期間を定めることは、行政庁の法的義務である。',0,'標準処理期間は「定めるよう努める」努力義務。定めたら公にする義務がある。','行政手続法6条'],
['t3','gyosei','行政手続法','不利益処分の処分基準を定めて公にすることは、行政庁の努力義務である。',1,'審査基準（義務）と処分基準（努力義務）の違いは超頻出。','行政手続法12条1項'],
['t4','gyosei','行政手続法','許認可等を取り消す不利益処分をしようとするときは、原則として聴聞の手続を執らなければならない。',1,'重い処分（許認可の取消し、資格のはく奪など）は聴聞、それ以外は弁明の機会の付与。','行政手続法13条1項1号'],
['t5','gyosei','行政手続法','申請を拒否する処分は不利益処分にあたるので、聴聞または弁明の機会の付与が必要である。',0,'申請拒否処分は「不利益処分」の定義から除かれている。ただし理由の提示は必要。','行政手続法2条4号ロ'],
['t6','gyosei','行政手続法','申請により求められた許認可等を拒否する処分をする場合は、原則として、申請者に対し同時にその理由を示さなければならない。',1,'書面で処分するときは理由も書面で示す。','行政手続法8条'],
['t7','gyosei','行政手続法','弁明の機会の付与は、行政庁が口頭ですることを認めたときを除き、弁明書を提出して行う。',1,'聴聞は口頭（期日に出頭）、弁明は書面が原則。','行政手続法29条1項'],
['t8','gyosei','行政手続法','行政指導に携わる者は、相手方が行政指導に従わなかったことを理由として、不利益な取扱いをしてはならない。',1,'従わなかったことを理由とする不利益取扱いの禁止。','行政手続法32条2項'],
['t9','gyosei','行政手続法','行政指導の中止等の求めは、何人もすることができる。',0,'中止等の求めができるのは、法律に根拠がある行政指導の「相手方」。「何人も」できるのは処分等の求め。','行政手続法36条の2'],
['t10','gyosei','行政手続法','法令違反の事実を是正するための処分や行政指導がされていないと思うときは、何人も、その旨を申し出て、処分等をすることを求めることができる。',1,'これが「処分等の求め」。t9とセットで覚える。','行政手続法36条の3'],
['t11','gyosei','行政手続法','命令等を定める際の意見公募手続では、意見提出期間は原則として公示の日から起算して30日以上でなければならない。',1,'パブリックコメントの期間。「30日以上」。','行政手続法39条3項'],
['t12','gyosei','行政手続法','地方公共団体の機関がする処分のうち、根拠が条例や規則に置かれているものには、行政手続法の処分に関する規定は適用されない。',1,'その場合は各自治体の行政手続条例による。','行政手続法3条3項'],
['t13','gyosei','行政手続法','届出は、法令に定められた形式上の要件に適合していれば、提出先の機関の事務所に到達したときに、届出をすべき手続上の義務が履行されたものとされる。',1,'受理されたかどうかは関係ない（到達主義）。','行政手続法37条'],

['f1','gyosei','行政不服審査法','処分についての審査請求は、処分があったことを知った日の翌日から起算して3月以内にしなければならない（正当な理由がある場合を除く）。',1,'不服審査は「3か月」、取消訴訟は「6か月」。','行政不服審査法18条1項'],
['f2','gyosei','行政不服審査法','処分についての審査請求は、処分があった日の翌日から起算して1年を経過したときは、正当な理由がある場合を除き、することができない。',1,'知らなくても1年で終わり（客観的期間）。','行政不服審査法18条2項'],
['f3','gyosei','行政不服審査法','審査請求は、法律に特別の定めがある場合を除き、処分庁等に上級行政庁があるときは、原則として処分庁等の最上級行政庁に対してする。',1,'上級行政庁がない場合は処分庁等にする。','行政不服審査法4条'],
['f4','gyosei','行政不服審査法','再調査の請求は、個別の法律に再調査の請求をすることができる旨の定めがある場合に限り、することができる。',1,'税金関係などで定められている。','行政不服審査法5条1項'],
['f5','gyosei','行政不服審査法','審査請求は、他の法律や条例に口頭ですることができる旨の定めがない限り、審査請求書を提出してしなければならない。',1,'書面が原則。','行政不服審査法19条1項'],
['f6','gyosei','行政不服審査法','審査請求がされると、処分の効力や執行は原則として停止される。',0,'原則は「執行不停止」。必要があれば執行停止を申し立てる。','行政不服審査法25条1項'],
['f7','gyosei','行政不服審査法','審理員には、審査請求の対象となる処分に関与した者を指名してはならない。',1,'公正な審理のため。審理員は審査庁に所属する職員から指名される。','行政不服審査法9条'],
['f8','gyosei','行政不服審査法','審査庁は、審査請求に対する裁決で、審査請求人の不利益に処分を変更することができる。',0,'不利益変更は禁止されている。','行政不服審査法48条'],
['f9','gyosei','行政不服審査法','法令に基づき申請をした者は、行政庁が相当の期間内に何らの処分もしない場合、不作為についての審査請求をすることができる。',1,'不作為の審査請求には期間制限がない（不作為が続いている間はできる）。','行政不服審査法3条'],

['s1','gyosei','行政事件訴訟法','取消訴訟は、処分があったことを知った日から6箇月を経過したときは、正当な理由がない限り提起することができない。',1,'「翌日から」ではない点にも注意（行訴法は「知った日から」）。','行政事件訴訟法14条1項'],
['s2','gyosei','行政事件訴訟法','取消訴訟は、処分の日から1年を経過したときは、正当な理由がない限り提起することができない。',1,'不服審査も取消訴訟も、客観的期間は1年。','行政事件訴訟法14条2項'],
['s3','gyosei','行政事件訴訟法','処分の取消しの訴えは、法律に特別の定めがない限り、審査請求をしないで直ちに提起することができる。',1,'自由選択主義。個別法で審査請求前置が定められている場合だけ例外。','行政事件訴訟法8条1項'],
['s4','gyosei','行政事件訴訟法','取消訴訟は、処分の取消しを求めるにつき「法律上の利益」を有する者に限り提起することができる。',1,'原告適格の条文。第三者の原告適格は判例が多く頻出。','行政事件訴訟法9条1項'],
['s5','gyosei','行政事件訴訟法','取消訴訟の被告は、処分をした行政庁の所属する国または公共団体である。',1,'行政庁そのものではなく、国・公共団体が被告。','行政事件訴訟法11条1項'],
['s6','gyosei','行政事件訴訟法','取消訴訟が提起されると、処分の効力は当然に停止される。',0,'執行不停止が原則。不服審査と同じ。','行政事件訴訟法25条1項'],
['s7','gyosei','行政事件訴訟法','処分が違法でも、取り消すことが公共の福祉に適合しないと認めるときは請求を棄却でき、その場合は判決の主文で処分が違法であることを宣言しなければならない。',1,'これが「事情判決」。記述式でも狙われる。','行政事件訴訟法31条1項'],
['s8','gyosei','行政事件訴訟法','処分を取り消す判決は、第三者に対しても効力を有する。',1,'取消判決の第三者効。','行政事件訴訟法32条1項'],
['s9','gyosei','行政事件訴訟法','無効等確認の訴えには、出訴期間の制限がない。',1,'無効な処分はいつまでも無効なので期間制限はない。','行政事件訴訟法36条・38条'],
['s10','gyosei','行政事件訴訟法','非申請型の義務付けの訴えは、一定の処分がされないことで重大な損害を生ずるおそれがあり、かつ、その損害を避けるため他に適当な方法がないときに限り提起できる。',1,'申請型は「不作為の違法確認」や「取消訴訟」などと併合提起する。','行政事件訴訟法37条の2第1項'],

['k1','gyosei','国家賠償法','公権力の行使にあたる公務員が、職務を行うについて故意または過失によって違法に他人に損害を加えたときは、国または公共団体が賠償責任を負う。',1,'国家賠償法1条の基本形。','国家賠償法1条1項'],
['k2','gyosei','国家賠償法','判例によれば、国家賠償法1条の場合、公務員個人も被害者に対して直接賠償責任を負う。',0,'判例は公務員個人の責任を否定している。国・公共団体が責任を負う。','最判昭和30年4月19日'],
['k3','gyosei','国家賠償法','国または公共団体が賠償した場合、公務員に故意または重大な過失があったときは、その公務員に求償できる。',1,'軽過失なら求償できない。','国家賠償法1条2項'],
['k4','gyosei','国家賠償法','職務行為にあたるかは、客観的に職務執行の外形をそなえているかで判断される。',1,'外形標準説。非番の警察官が制服を着て強盗した事件で国の責任を認めた。','最判昭和31年11月30日'],
['k5','gyosei','国家賠償法','国家賠償法2条の公の営造物の設置・管理の瑕疵による責任は、無過失責任である。',1,'管理者に過失がなくても責任が生じる（ただし不可抗力は除く）。','国家賠償法2条1項'],

['j1','gyosei','地方自治法','普通地方公共団体とは、都道府県および市町村をいう。',1,'特別区・地方公共団体の組合・財産区は特別地方公共団体。','地方自治法1条の3'],
['j2','gyosei','地方自治法','東京都の特別区（23区）は、普通地方公共団体である。',0,'特別区は「特別」地方公共団体。','地方自治法1条の3第3項'],
['j3','gyosei','地方自治法','条例の制定改廃の直接請求は、選挙権を有する者の50分の1以上の連署をもって、長に対して行う。',1,'事務監査請求も50分の1（監査委員へ）。','地方自治法74条'],
['j4','gyosei','地方自治法','議会の解散請求は、原則として選挙権を有する者の3分の1以上の連署をもって、選挙管理委員会に対して行う。',1,'解散・解職（リコール）は原則3分の1。有権者が多い団体では要件が緩和される。','地方自治法76条'],
['j5','gyosei','地方自治法','住民監査請求は、その地方公共団体の住民であれば、1人でもすることができる。',1,'選挙権は不要で、法人もできる。直接請求（連署が必要）との違いに注意。','地方自治法242条'],
['j6','gyosei','地方自治法','住民訴訟は、住民監査請求を経なくても提起することができる。',0,'住民監査請求前置。監査請求をした住民だけが提起できる。','地方自治法242条の2'],

['m1','minpo','総則','成年年齢は18歳である。',1,'2022年4月から18歳。','民法4条'],
['m2','minpo','総則','未成年者が法定代理人の同意を得ずにした法律行為は、原則として取り消すことができる。',1,'単に権利を得る行為や、処分を許された財産の処分などは例外。','民法5条'],
['m3','minpo','総則','制限行為能力者が、行為能力者であることを信じさせるため詐術を用いたときは、その行為を取り消すことができない。',1,'だました者は保護しない。','民法21条'],
['m4','minpo','総則','相手方と通じてした虚偽の意思表示は無効であり、その無効は善意の第三者に対抗することができない。',1,'通謀虚偽表示。第三者は「善意」だけでよい（無過失は不要）。','民法94条'],
['m5','minpo','総則','錯誤に基づく意思表示は、一定の要件を満たせば無効となる。',0,'2020年の改正で「取り消すことができる」に変わった。古い教材に注意。','民法95条1項'],
['m6','minpo','総則','詐欺による意思表示の取消しは、善意でかつ過失がない第三者に対抗することができない。',1,'詐欺は「善意無過失」の第三者が保護される。','民法96条3項'],
['m7','minpo','総則','強迫による意思表示の取消しは、善意無過失の第三者にも対抗することができる。',1,'強迫された人は落ち度がないので、第三者より保護される。','民法96条3項の反対解釈'],
['m8','minpo','総則','無権代理行為を本人が追認したときは、別段の意思表示がない限り、契約の時にさかのぼって効力を生ずる。',1,'追認の遡及効。ただし第三者の権利を害することはできない。','民法116条'],
['m9','minpo','総則','債権は、債権者が権利を行使できることを知った時から5年間、または権利を行使できる時から10年間行使しないときは、時効によって消滅する。',1,'「知った時から5年／行使できる時から10年」。','民法166条1項'],
['m10','minpo','総則','時効の利益は、あらかじめ放棄することができる。',0,'あらかじめ放棄はできない（時効完成後の放棄はできる）。','民法146条'],
['m11','minpo','総則','取消権は、追認をすることができる時から5年間行使しないとき、または行為の時から20年を経過したときは、時効によって消滅する。',1,'「5年／20年」。','民法126条'],

['b1','minpo','物権','不動産に関する物権の得喪および変更は、登記をしなければ第三者に対抗することができない。',1,'二重譲渡では先に登記した方が勝つ。','民法177条'],
['b2','minpo','物権','動産に関する物権の譲渡は、引渡しがなければ第三者に対抗することができない。',1,'動産は「引渡し」が対抗要件。','民法178条'],
['b3','minpo','物権','即時取得は、不動産についても成立する。',0,'即時取得は「動産」だけ。','民法192条'],
['b4','minpo','物権','所有の意思をもって、平穏かつ公然と他人の物を占有した者は、占有開始時に善意無過失なら10年、そうでなければ20年で所有権を取得する。',1,'取得時効「10年／20年」。','民法162条'],
['b5','minpo','物権','共有者は、5年を超えない期間内であれば、共有物を分割しない旨の契約をすることができる。',1,'各共有者はいつでも分割請求できるのが原則。','民法256条1項'],
['b6','minpo','物権','抵当権は、目的物の使用収益を設定者に委ねたまま設定できる担保物権である。',1,'家に住みながら住宅ローンの担保にできるのはこのため。','民法369条'],
['b7','minpo','物権','抵当権者は、目的物の売却や滅失によって債務者が受けるべき金銭に対しても、抵当権を行使することができる。',1,'物上代位。払渡し前に差押えが必要。','民法372条・304条'],
['b8','minpo','物権','留置権者は、留置物から生ずる果実を収取し、他の債権者に先立って自己の債権の弁済に充当することができる。',1,'果実の収取権。','民法297条1項'],

['d1','minpo','債権','債務の不履行が債務者の責めに帰することができない事由によるものであるときでも、債権者は損害賠償を請求できる。',0,'帰責事由がなければ損害賠償は請求できない。','民法415条1項ただし書'],
['d2','minpo','債権','契約を解除するには、債務者に帰責事由があることが必要である。',0,'2020年改正で、解除に帰責事由は不要になった（損害賠償との違い）。','民法541条〜543条'],
['d3','minpo','債権','保証契約は、書面（または電磁的記録）でしなければ、その効力を生じない。',1,'口約束の保証は無効。','民法446条2項・3項'],
['d4','minpo','債権','連帯債務者の1人に対する履行の請求は、原則として他の連帯債務者に対しても効力を生ずる。',0,'2020年改正で「相対効」が原則に。他の連帯債務者には効力が及ばない（別段の合意は可）。','民法441条'],
['d5','minpo','債権','債権譲渡を債務者以外の第三者に対抗するには、確定日付のある証書による通知または承諾が必要である。',1,'債務者に対抗するだけなら、通常の通知・承諾でよい。','民法467条'],
['d6','minpo','債権','売買の目的物が種類・品質に関して契約の内容に適合しない場合、買主は追完請求、代金減額請求、損害賠償請求、解除をすることができる。',1,'契約不適合責任（旧瑕疵担保責任）。','民法562条〜564条'],
['d7','minpo','債権','種類・品質の契約不適合について、買主は不適合を知った時から1年以内に売主に通知しないと、原則として権利を失う。',1,'売主が引渡し時に悪意・重過失なら別。','民法566条'],
['d8','minpo','債権','賃借人は、賃貸人の承諾を得なければ、賃借権を譲り渡したり賃借物を転貸したりすることができない。',1,'無断で行えば解除されうる（背信的行為と認めるに足りない特段の事情があれば不可）。','民法612条'],
['d9','minpo','債権','使用者責任に基づいて被害者に賠償した使用者は、被用者に対して一切求償することができない。',0,'求償はできる。ただし判例は信義則上相当な限度に制限する。','民法715条3項'],
['d10','minpo','債権','不法行為による損害賠償請求権は、被害者が損害および加害者を知った時から3年（人の生命・身体の侵害は5年）行使しないと時効で消滅する。',1,'不法行為の時から20年でも消滅する。','民法724条・724条の2'],

['r1','minpo','親族・相続','婚姻は、男女とも18歳にならなければすることができない。',1,'2022年4月から男女とも18歳。','民法731条'],
['r2','minpo','親族・相続','配偶者と子が相続人である場合、配偶者の法定相続分は2分の1である。',1,'配偶者＋直系尊属なら3分の2、配偶者＋兄弟姉妹なら4分の3。','民法900条'],
['r3','minpo','親族・相続','配偶者と兄弟姉妹が相続人である場合、配偶者の法定相続分は3分の2である。',0,'4分の3。3分の2は配偶者＋直系尊属のとき。','民法900条'],
['r4','minpo','親族・相続','兄弟姉妹にも遺留分がある。',0,'兄弟姉妹には遺留分がない。','民法1042条'],
['r5','minpo','親族・相続','相続の放棄は、自己のために相続の開始があったことを知った時から3箇月以内に、家庭裁判所に申述してしなければならない。',1,'この期間を「熟慮期間」という。','民法915条・938条'],
['r6','minpo','親族・相続','自筆証書遺言に添付する財産目録は、自書でなくてもよいが、各頁に署名押印が必要である。',1,'本文・日付・氏名は自書が必要。','民法968条'],
['r7','minpo','親族・相続','15歳に達した者は、遺言をすることができる。',1,'未成年でも15歳から単独で遺言できる。','民法961条'],

['h1','shoho','会社法','株式会社の設立方法には、発起設立と募集設立がある。',1,'発起人が全株を引き受けるのが発起設立。','会社法25条'],
['h2','shoho','会社法','株主の責任は、その有する株式の引受価額を限度とする。',1,'株主有限責任の原則。','会社法104条'],
['h3','shoho','会社法','すべての株式会社は、取締役会を設置しなければならない。',0,'公開会社などに限られる。小さな非公開会社は取締役1人でもよい。','会社法326条・327条'],
['h4','shoho','会社法','公開会社でない株式会社は、定款によって取締役の任期を選任後10年以内まで伸長することができる。',1,'原則は2年。','会社法332条'],
['h5','shoho','会社法','合同会社の社員は、全員が有限責任社員である。',1,'合名会社は全員無限責任、合資会社は無限と有限が混在。','会社法576条4項'],

['l1','kiso','法の用語','法令で「推定する」と定められている場合は、反対の証拠があっても覆すことはできない。',0,'反対の証拠で覆せないのは「みなす」。「推定する」は反証で覆せる。','法令用語'],
['l2','kiso','法の用語','特別法は一般法に優先する。',1,'例：会社法（特別法）は民法（一般法）に優先する。','法の適用関係'],
['l3','kiso','法の用語','法律用語の「善意」とは、ある事実を知らないことをいう。',1,'「悪意」は知っていること。道徳的な善悪とは関係ない。','法令用語'],

['x1','chishiki','行政書士法','行政書士となる資格を有する者が行政書士となるには、日本行政書士会連合会に備える行政書士名簿に登録を受けなければならない。',1,'試験に受かっただけでは名乗れない。','行政書士法6条'],
['x2','chishiki','行政書士法','行政書士は、正当な事由がある場合でなければ、依頼を拒むことができない。',1,'依頼に応ずる義務。','行政書士法11条'],
['x3','chishiki','行政書士法','行政書士でなくなった後は、業務上知り得た秘密を漏らしても行政書士法上の問題はない。',0,'行政書士でなくなった後も守秘義務は続く。','行政書士法12条'],
['x4','chishiki','個人情報保護','個人情報保護法の「個人情報」は、生存する個人に関する情報に限られる。',1,'亡くなった人の情報は原則として対象外。','個人情報保護法2条1項'],
['x5','chishiki','個人情報保護','個人情報取扱事業者は、原則として、あらかじめ本人の同意を得ないで個人データを第三者に提供してはならない。',1,'法令に基づく場合などの例外あり。','個人情報保護法27条1項'],
['x6','chishiki','個人情報保護','個人情報取扱事業者は、原則として、あらかじめ本人の同意を得ないで要配慮個人情報を取得してはならない。',1,'要配慮個人情報＝人種・信条・病歴・犯罪歴など。','個人情報保護法20条2項']
];

/* 暗記カード [id, 科目, 表, 裏] */
const N=[
['n1','gyosei','審査請求の期間','知った日の翌日から3か月\n処分の日の翌日から1年'],
['n2','gyosei','再調査の請求をした後の審査請求の期間','再調査の決定を知った日の翌日から1か月'],
['n3','gyosei','取消訴訟の出訴期間','知った日から6か月\n処分の日から1年'],
['n4','gyosei','意見公募手続の意見提出期間','公示の日から30日以上'],
['n5','gyosei','条例の制定改廃請求（直接請求）','有権者の50分の1以上 → 長へ'],
['n6','gyosei','事務の監査請求（直接請求）','有権者の50分の1以上 → 監査委員へ'],
['n7','gyosei','議会の解散請求・長や議員の解職請求','原則 有権者の3分の1以上 → 選挙管理委員会へ'],
['n8','gyosei','住民監査請求の期間','行為のあった日（終わった日）から1年'],
['n9','gyosei','住民訴訟の出訴期間','監査結果の通知などから30日以内'],
['n10','kenpo','衆議院解散後の総選挙と国会召集','解散から40日以内に総選挙\n選挙から30日以内に召集'],
['n11','kenpo','法律案の衆議院の再可決','出席議員の3分の2以上'],
['n12','kenpo','参議院が法律案を議決しないとき','受け取ってから60日以内に議決しない\n→ 衆議院は否決とみなせる'],
['n13','kenpo','予算・条約で参議院が議決しないとき','受け取ってから30日以内\n→ 衆議院の議決が国会の議決'],
['n14','kenpo','憲法改正の発議','各議院の総議員の3分の2以上'],
['n15','minpo','債権の消滅時効','知った時から5年\n行使できる時から10年'],
['n16','minpo','人の生命・身体の侵害による損害賠償（債務不履行）','知った時から5年\n行使できる時から20年'],
['n17','minpo','不法行為の損害賠償請求権','知った時から3年（生命・身体は5年）\n不法行為の時から20年'],
['n18','minpo','取得時効','善意無過失で占有開始 → 10年\nそれ以外 → 20年'],
['n19','minpo','取消権の期間','追認できる時から5年\n行為の時から20年'],
['n20','minpo','契約不適合（種類・品質）の通知','不適合を知った時から1年以内'],
['n21','minpo','相続の放棄・限定承認','知った時から3か月以内に家庭裁判所へ'],
['n22','minpo','法定相続分（配偶者）','子と → 2分の1\n直系尊属と → 3分の2\n兄弟姉妹と → 4分の3'],
['n23','minpo','遺留分の割合','直系尊属だけが相続人 → 3分の1\nそれ以外 → 2分の1\n兄弟姉妹 → なし'],
['n24','minpo','遺留分侵害額請求権','知った時から1年\n相続開始から10年'],
['n25','minpo','遺言ができる年齢','15歳'],
['n26','shoho','取締役の任期','原則2年\n非公開会社は定款で10年まで'],
['n27','shoho','監査役の任期','原則4年\n非公開会社は定款で10年まで'],
['n28','chishiki','合格基準','300点中180点以上\n法令等科目 122点以上（50%）\n基礎知識科目 24点以上（40%）']
];

/* 記述式 [id, 科目, 問題, 模範解答, キーワード(いずれか一致)] */
const W=[
['w1','gyosei','行政庁の処分が違法であるが、これを取り消すと公の利益に著しい障害を生ずる場合、裁判所はどのような判決をすることができ、その際、何をしなければならないか。40字程度で記述しなさい。','事情判決として請求を棄却することができ、判決の主文で処分が違法であることを宣言しなければならない。',[['事情判決'],['棄却'],['主文'],['違法'],['宣言']]],
['w2','gyosei','Xは許可の申請をしたが、行政庁は相当の期間が過ぎても何の処分もしない。Xが許可を得るために裁判所に提起すべき訴訟は何か。併合提起すべき訴訟も含め、40字程度で記述しなさい。','不作為の違法確認の訴えを併合提起したうえで、許可をすべき旨を命ずることを求める義務付けの訴えを提起する。',[['不作為の違法確認'],['併合'],['義務付け']]],
['w3','gyosei','審査請求があったとき、審理手続を主宰するのは誰か。また、その者は審理手続を終結した後、何を作成して誰に提出するか。40字程度で記述しなさい。','審査庁が指名する審理員が主宰し、審理手続の終結後に審理員意見書を作成して審査庁に提出する。',[['審理員'],['審理員意見書','意見書'],['審査庁']]],
['w4','gyosei','国が国家賠償法1条1項に基づき被害者に賠償した場合、国はどのようなときに、誰に対して求償することができるか。40字程度で記述しなさい。','公務員に故意または重大な過失があったときに、国はその公務員に対して求償することができる。',[['故意'],['重大な過失','重過失'],['公務員'],['求償']]],
['w5','minpo','AはBにだまされて自己の土地をBに売り、Bはその土地をCに転売した。Aが詐欺を理由とする取消しをCに対抗できないのは、Cがどのような者である場合か。40字程度で記述しなさい。','Cが、AがBに詐欺されたことについて善意で、かつ過失がない者である場合、Aは取消しをCに対抗できない。',[['善意'],['過失がない','無過失'],['対抗']]],
['w6','minpo','無権代理人Bと契約した相手方Cは、本人Aに対してどのようなことができ、Aが期間内に確答しないときはどうなるか。40字程度で記述しなさい。','相当の期間を定めて追認するかどうかを確答すべき旨を催告でき、確答がなければ追認を拒絶したものとみなされる。',[['相当の期間'],['催告'],['確答'],['追認を拒絶','追認拒絶'],['みなす','みなされ']]],
['w7','minpo','売買の目的物の品質が契約の内容に適合しなかった。買主が代金の減額を請求するためには、原則としてどのような手順が必要か。40字程度で記述しなさい。','相当の期間を定めて履行の追完を催告し、その期間内に追完がないときに、不適合の程度に応じて代金減額を請求できる。',[['相当の期間'],['追完'],['催告'],['不適合の程度']]]
];

/* 入門講義 */
const L=[
['まず全体像：何をどれだけ取れば受かるか',`<p>行政書士試験は<b>300点満点で180点（6割）取れば合格</b>。周りと競う相対評価ではなく、点数を取れば全員受かる。</p>
<p>ただし<b>足切り</b>がある。法令等科目で122点以上（5割）、基礎知識科目で24点以上（4割）が必要。</p>
<ul><li>行政法　112点（全体の37%）</li><li>民法　76点</li><li>基礎知識　56点</li><li>憲法　28点</li><li>商法・会社法　20点</li><li>基礎法学　8点</li></ul>
<p>出題形式は、5肢択一（1問4点）、多肢選択（1問8点）、記述式（1問20点×3問）。<b>行政法と民法だけで188点</b>あるので、ここで勝負が決まる。</p>`],
['1年の進め方：理解する科目と覚える科目',`<p>民法は「理解7・暗記3」。事例問題が中心で、<b>人物関係の図を描いて「誰が誰に何を言えるか」</b>を考える科目。最初に時間をかけてじっくり進める。</p>
<p>行政法は「暗記7・理解3」。条文の言い回しや「○日以内」がそのまま問われる。<b>一問一答を毎日回して、反射的に答えられる状態</b>を目指す。</p>
<p>このアプリでは、正解した問題は日を空けて、間違えた問題は翌日にまた出す。毎日「今日の復習」を空にするのが、いちばん効率のいい使い方。</p>
<p>テキスト（または通信講座）を1冊決めて読み、その日に読んだ範囲の○×をここで解く。この往復を1年続ける。</p>`],
['憲法：人権は判例、統治は条文',`<p>憲法は大きく<b>人権</b>と<b>統治</b>に分かれる。</p>
<p><b>人権</b>は、表現の自由や職業選択の自由などをめぐる最高裁判例の結論と理由が問われる。「どんな事件で、どっちが勝ったか、なぜか」をセットで覚える。</p>
<p><b>統治</b>（国会・内閣・裁判所・財政）は条文の暗記で確実に点になる。「出席議員の3分の2」と「総議員の3分の2」の違いなど、数字のひっかけが定番。</p>`],
['行政法：6つの法律の関係をつかむ',`<p>行政法という法律はない。次のような法律の集まりを「行政法」と呼ぶ。</p>
<ul><li><b>行政法総論</b>：行政行為や強制執行など、全体の基本的な考え方</li>
<li><b>行政手続法</b>：処分をする<b>前</b>のルール（理由の提示、聴聞など）</li>
<li><b>行政不服審査法</b>：処分の<b>後</b>、行政に見直しを求める手続（審査請求）</li>
<li><b>行政事件訴訟法</b>：処分の<b>後</b>、裁判所で争う手続（取消訴訟など）</li>
<li><b>国家賠償法</b>：行政のせいで受けた損害をお金で償ってもらう</li>
<li><b>地方自治法</b>：都道府県・市町村の仕組みと住民の権利</li></ul>
<p>「処分の前→処分の後（行政に言う／裁判所に言う）→お金」という流れで覚えると、どの法律の話か迷わなくなる。</p>`],
['民法：4つのパートを順番に',`<p>民法は<b>総則 → 物権 → 債権 → 親族・相続</b>の順に学ぶ。</p>
<ul><li><b>総則</b>：意思表示（詐欺・錯誤など）、代理、時効。最初の山場</li>
<li><b>物権</b>：所有権、登記、抵当権。「二重譲渡はどっちが勝つか」の世界</li>
<li><b>債権</b>：契約、債務不履行、不法行為。いちばん範囲が広い</li>
<li><b>親族・相続</b>：婚姻、相続分、遺言。数字が多く、暗記で点になる</li></ul>
<p>2020年の改正（錯誤が「取消し」に、解除に帰責事由が不要に、など）より前の古い教材は使わないこと。</p>`],
['商法・会社法と基礎法学：深追いしない',`<p>商法・会社法は5問20点だが範囲が広く、費用対効果が悪い。<b>会社の設立と機関（株主総会・取締役）にしぼって2〜3問取れればOK</b>。</p>
<p>基礎法学は2問。「推定する」と「みなす」の違いなど、法律用語の基本だけ押さえる。</p>`],
['基礎知識：足切りを確実に超える',`<p>14問中<b>6問（24点）取らないと、法令科目が満点でも不合格</b>。</p>
<ul><li><b>文章理解</b>（3問）：国語の読解。解き方を覚えれば安定して取れる</li>
<li><b>行政書士法など業務関連の法令</b>：条文から素直に出るので稼ぎどころ</li>
<li><b>個人情報保護・情報通信</b>：個人情報保護法の定義を中心に</li>
<li><b>政治・経済・社会</b>：範囲が無限なので、ニュースを追う程度で深追いしない</li></ul>`],
['記述式：40字で答える技術',`<p>記述式は1問20点×3問（行政法1問・民法2問）。部分点がある。</p>
<ul><li><b>問いの言葉をそのまま使って答える</b>（「何をしなければならないか」→「〜しなければならない」）</li>
<li><b>キーワードが点になる</b>：「事情判決」「善意無過失」など決まった用語を正確に書く</li>
<li>40字前後（45字以内）にまとめる。長く書いても加点されない</li></ul>
<p>択一の知識が固まる7月ごろから練習を始めるのがおすすめ。</p>`]
];

/* ロードマップ（月は1始まり） */
const PH=[
{f:[2026,12],t:[2027,1],n:'導入期',h:60,focus:'民法（総則・物権）と憲法の全体像',tk:['入門講義をすべて読む','テキストを1冊決め、民法総則から読み始める','民法・憲法の○×を毎日20問']},
{f:[2027,2],t:[2027,4],n:'インプット期',h:80,focus:'行政法をひと通り＋民法（債権・親族相続）',tk:['行政手続法→不服審査法→事件訴訟法の順に読む','暗記カードで期間・数字を毎日回す','「今日の復習」を毎日0にする']},
{f:[2027,5],t:[2027,6],n:'2周目',h:85,focus:'行政法・民法の2周目、商法・基礎法学',tk:['過去問を科目別に解き始める','正答率70%未満の科目を重点的に','商法は設立と機関だけにしぼる']},
{f:[2027,7],t:[2027,8],n:'過去問期',h:90,focus:'過去問10年分、記述式、基礎知識',tk:['受験申込（例年7〜8月）を忘れずに','記述式を週3問','文章理解を毎日1問']},
{f:[2027,9],t:[2027,10],n:'模試・弱点つぶし',h:85,focus:'模試で時間配分を固める',tk:['模試を2〜3回受ける','間違えた論点をアプリで重点的に復習','条文を素読する']},
{f:[2027,11],t:[2027,11],n:'直前期',h:30,focus:'数字・期間の総復習と体調管理',tk:['暗記カードを全部回す','新しい教材には手を出さない','前日は早く寝る']}
];

/* ========= 状態と保存 ========= */
const KEY='gyosei-navi-v1';
const fmt=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const today=()=>fmt(new Date());
const addDays=(s,n)=>{const[y,m,d]=s.split('-').map(Number);return fmt(new Date(y,m-1,d+n))};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const $=s=>document.querySelector(s);
const INT=[0,1,3,7,14,30,60];

let S={it:{},mins:{},cnt:{}};
try{const r=JSON.parse(localStorage.getItem(KEY)||'null');if(r&&r.it)S=Object.assign(S,r)}catch(e){}

const SIDKEY='gyosei-sync-id';
let ft=null,canPush=false,aiOn=false,sid=null;
try{sid=localStorage.getItem(SIDKEY)}catch(e){}
function saveLocal(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}
function persist(){saveLocal();clearTimeout(ft);ft=setTimeout(flush,1500)}
async function flush(){
  if(!canPush||!sid)return;
  try{const r=await fetch('/api/sync?id='+sid,{method:'PUT',headers:{'content-type':'application/json'},body:JSON.stringify(S)});
    setSync(r.ok?'クラウドに保存中':'この端末に保存中（同期エラー）')}
  catch(e){setSync('この端末に保存中（オフライン）')}
}
function setSync(t){$('#sync').textContent=t}

function grade(id,ok){
  const it=Object.assign({b:0,r:0,w:0},S.it[id]);
  if(ok){it.b=Math.min(it.b+1,INT.length-1);it.r++;it.d=addDays(today(),INT[it.b])}
  else{it.b=0;it.w++;it.d=addDays(today(),1)}
  it.t=Date.now();S.it[id]=it;
  const k=today();S.cnt[k]=(S.cnt[k]||0)+1;persist(id);
}
const isDue=id=>S.it[id]&&S.it[id].d<=today();

/* ========= ホーム ========= */
function curPhase(){const d=new Date(),v=d.getFullYear()*12+d.getMonth()+1;
  let i=PH.findIndex(p=>v>=p.f[0]*12+p.f[1]&&v<=p.t[0]*12+p.t[1]);
  if(i<0)i=v<PH[0].f[0]*12+PH[0].f[1]?0:PH.length-1;return i}
function streak(){let n=0,d=today();if(!(S.cnt[d]||S.mins[d]))d=addDays(d,-1);
  while(S.cnt[d]||S.mins[d]){n++;d=addDays(d,-1)}return n}
function renderHome(){
  const days=Math.max(0,Math.ceil((EXAM-new Date(new Date().toDateString()))/864e5));
  $('#days').textContent=days;
  const pi=curPhase(),p=PH[pi];
  $('#phase').innerHTML=`<div class="mut sm">いまの時期</div><h3 style="font-size:22px;margin:2px 0 6px">${esc(p.n)}：${esc(p.focus)}</h3>
  <ul style="margin:6px 0 10px;padding-left:1.2em">${p.tk.map(t=>`<li>${esc(t)}</li>`).join('')}</ul>
  <div class="row"><a href="#quiz"><button class="btn">今日の復習を始める</button></a><a href="#learn"><button>入門講義</button></a></div>`;
  const all=[...Q.map(q=>q[0]),...N.map(n=>n[0])],due=all.filter(isDue).length;
  $('#stats').innerHTML=`<div><b>${S.cnt[today()]||0}</b><span class="sm mut">今日解いた数</span></div><div><b>${due}</b><span class="sm mut">復習待ち</span></div><div><b>${streak()}</b><span class="sm mut">連続日数</span></div>`;
  const tot=Object.values(S.mins).reduce((a,b)=>a+b,0),h=tot/60;
  $('#hrs').textContent=`${h.toFixed(1)} / ${GOAL_H}時間（今日 ${S.mins[today()]||0}分）`;
  $('#hbar').style.width=Math.min(100,h/GOAL_H*100)+'%';
  $('#subj').innerHTML=Object.keys(SUB).map(k=>{
    const qs=Q.filter(q=>q[1]===k);let r=0,w=0,seen=0;
    qs.forEach(q=>{const it=S.it[q[0]];if(it){seen++;r+=it.r;w+=it.w}});
    const acc=r+w?Math.round(r/(r+w)*100):null;
    return `<div class="srow"><div class="row"><b>${SUB[k]} <span class="mut sm">${PTS[k]}点</span></b><span class="sm mut">${acc===null?'未着手':'正答率 '+acc+'%'}・${seen}/${qs.length}問</span></div><div class="bar"><i style="width:${qs.length?seen/qs.length*100:0}%"></i></div></div>`}).join('');
  $('#road').innerHTML=PH.map((p,i)=>`<div class="step${i===pi?' now':''}"><div class="m">${p.f[1]}月${p.f[1]===p.t[1]&&p.f[0]===p.t[0]?'':'〜'+p.t[1]+'月'}<br><span class="mut sm">月${p.h}h</span></div><div><b>${esc(p.n)}</b><div class="sm">${esc(p.focus)}</div></div></div>`).join('');
  renderSyncCard();
}
let tStart=null,tTick=null;
$('#timer').addEventListener('click',()=>{
  if(tStart){const m=Math.round((Date.now()-tStart)/6e4);tStart=null;clearInterval(tTick);$('#timer').textContent='タイマー開始';if(m>0)addMin(m)}
  else{tStart=Date.now();const up=()=>{$('#timer').textContent='停止して記録（'+Math.floor((Date.now()-tStart)/6e4)+'分）'};up();tTick=setInterval(up,15000)}
});
document.querySelectorAll('[data-add]').forEach(b=>b.addEventListener('click',()=>addMin(+b.dataset.add)));
function addMin(m){const k=today();S.mins[k]=(S.mins[k]||0)+m;persist();renderHome()}

/* ========= 講義 ========= */
$('#lessons').innerHTML=L.map((l,i)=>`<details class="card lesson"${i===0?' open':''}><summary>${i+1}. ${esc(l[0])}</summary>${l[1]}</details>`).join('');

/* ========= 一問一答 ========= */
let qsub='all',sess=null;
function qpool(){return Q.filter(q=>qsub==='all'||q[1]===qsub)}
function renderQMenu(){
  $('#qchips').innerHTML=[['all','すべて'],...Object.entries(SUB)].map(([k,v])=>`<button data-s="${k}" aria-pressed="${qsub===k}">${v}</button>`).join('');
  const P=qpool(),due=P.filter(q=>isDue(q[0])),fresh=P.filter(q=>!S.it[q[0]]),weak=P.filter(q=>{const it=S.it[q[0]];return it&&it.w>0&&it.b<2});
  const M=[['due','今日の復習',due.length,'期限が来た問題'],['new','新しい問題',Math.min(10,fresh.length),'まだ解いていない問題を10問'],['weak','苦手',weak.length,'間違えたことがあり、まだ定着していない問題'],['rand','ランダム10問',Math.min(10,P.length),'範囲内から無作為に']];
  $('#qmodes').innerHTML=M.map(m=>`<button class="card" style="display:block;width:100%;text-align:left" data-m="${m[0]}" ${m[2]?'':'disabled'}><div class="row" style="justify-content:space-between"><b style="font-size:17px">${m[1]}</b><b style="color:var(--acc);font-size:20px">${m[2]}問</b></div><div class="sm mut">${m[3]}</div></button>`).join('');
}
$('#qchips').addEventListener('click',e=>{const b=e.target.closest('[data-s]');if(b){qsub=b.dataset.s;renderQMenu()}});
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
$('#qmodes').addEventListener('click',e=>{const b=e.target.closest('[data-m]');if(!b)return;const P=qpool(),m=b.dataset.m;
  let list=m==='due'?P.filter(q=>isDue(q[0])):m==='new'?P.filter(q=>!S.it[q[0]]).slice(0,10):m==='weak'?P.filter(q=>{const it=S.it[q[0]];return it&&it.w>0&&it.b<2}):shuffle(P).slice(0,10);
  if(m!=='new')list=shuffle(list);
  sess={list,i:0,ok:0,ng:0,ans:null};$('#qmenu').hidden=true;$('#qplay').hidden=false;renderQ()});
function renderQ(){
  const el=$('#qplay');
  if(sess.i>=sess.list.length){el.innerHTML=`<h2>おつかれさま</h2><div class="stats"><div><b>${sess.list.length}</b><span class="sm mut">解いた</span></div><div><b style="color:var(--ok)">${sess.ok}</b><span class="sm mut">正解</span></div><div><b style="color:var(--ng)">${sess.ng}</b><span class="sm mut">不正解</span></div></div><p class="mut">間違えた問題は明日の「今日の復習」に出てくる。</p><button class="btn" id="qback">メニューに戻る</button>`;return}
  const q=sess.list[sess.i];
  el.innerHTML=`<div class="row" style="justify-content:space-between;margin-top:18px"><span class="sm mut">${SUB[q[1]]}・${esc(q[2])}</span><span class="sm mut">${sess.i+1} / ${sess.list.length}</span></div>
  <p class="q">${esc(q[3])}</p>
  <div class="ox"><button data-a="1" aria-label="正しい">○</button><button data-a="0" aria-label="誤り">×</button></div><div id="qres"></div>
  <div class="row" style="margin-top:16px"><button id="qback">中断する</button></div>`;
}
$('#qplay').addEventListener('click',async e=>{
  if(e.target.closest('#qback')){sess=null;$('#qplay').hidden=true;$('#qmenu').hidden=false;renderQMenu();renderHome();return}
  const a=e.target.closest('[data-a]');const q=sess&&sess.list[sess.i];
  if(a&&sess.ans===null){const ok=+a.dataset.a===q[4];sess.ans=ok;ok?sess.ok++:sess.ng++;grade(q[0],ok);
    document.querySelectorAll('.ox button').forEach(b=>{b.disabled=true;if(+b.dataset.a===q[4])b.style.borderColor='var(--ok)'});
    $('#qres').innerHTML=`<div class="verdict ${ok?'v-ok':'v-ng'}">${ok?'正解':'不正解'}　答えは${q[4]?'○':'×'}</div><p style="margin:4px 0">${esc(q[5])}</p><span class="ref">${esc(q[6])}</span>
    <div class="row" style="margin-top:14px"><button class="btn" id="qnext">次へ</button>${aiOn?'<button id="qai">AIにくわしく聞く</button>':''}</div><div id="qaiout"></div>`;
    $('#qnext').focus();return}
  if(e.target.closest('#qnext')){sess.i++;sess.ans=null;renderQ();return}
  if(e.target.closest('#qai')){const out=$('#qaiout'),btn=$('#qai');btn.disabled=true;out.className='ai';out.textContent='考え中…';
    try{out.textContent=await ai('explain',{q:q[3],a:q[4]?'○':'×',n:q[5],r:q[6]})}catch(err){out.textContent=err.message}
    btn.disabled=false}
});

/* ========= 暗記カード ========= */
let csess=null;
function renderCMenu(){
  const due=N.filter(n=>isDue(n[0])),fresh=N.filter(n=>!S.it[n[0]]);
  $('#cmodes').innerHTML=[['due','今日の復習',due.length],['new','新しいカード',Math.min(10,fresh.length)],['all','全部まとめて',N.length]].map(m=>`<button class="card" style="display:block;width:100%;text-align:left" data-c="${m[0]}" ${m[2]?'':'disabled'}><div class="row" style="justify-content:space-between"><b style="font-size:17px">${m[1]}</b><b style="color:var(--acc);font-size:20px">${m[2]}枚</b></div></button>`).join('');
  $('#clist').innerHTML=N.map(n=>`<div class="card soft"><div class="sm mut">${SUB[n[1]]}</div><b>${esc(n[2])}</b><div style="color:var(--acc);font-weight:700;white-space:pre-line">${esc(n[3])}</div></div>`).join('');
}
$('#cmodes').addEventListener('click',e=>{const b=e.target.closest('[data-c]');if(!b)return;const m=b.dataset.c;
  const list=m==='due'?shuffle(N.filter(n=>isDue(n[0]))):m==='new'?N.filter(n=>!S.it[n[0]]).slice(0,10):shuffle(N);
  csess={list,i:0,open:false};$('#cmenu').hidden=true;$('#cplay').hidden=false;renderC()});
function renderC(){const el=$('#cplay');
  if(csess.i>=csess.list.length){el.innerHTML=`<h2>おつかれさま</h2><p class="mut">「まだ」にしたカードは明日また出てくる。</p><button class="btn" id="cback">メニューに戻る</button>`;return}
  const n=csess.list[csess.i];
  el.innerHTML=`<div class="row" style="justify-content:space-between;margin-top:18px"><span class="sm mut">${SUB[n[1]]}</span><span class="sm mut">${csess.i+1} / ${csess.list.length}</span></div>
  <div class="card flip"><div>${esc(n[2])}</div>${csess.open?`<div class="back">${esc(n[3])}</div>`:''}</div>
  ${csess.open?`<div class="ox"><button data-k="0" style="font-size:18px">まだ</button><button data-k="1" class="btn" style="font-size:18px">覚えた</button></div>`:`<button class="btn" id="copen" style="width:100%;min-height:64px;font-size:18px">答えを見る</button>`}
  <div class="row" style="margin-top:16px"><button id="cback">中断する</button></div>`}
$('#cplay').addEventListener('click',e=>{
  if(e.target.closest('#cback')){csess=null;$('#cplay').hidden=true;$('#cmenu').hidden=false;renderCMenu();renderHome();return}
  if(e.target.closest('#copen')){csess.open=true;renderC();return}
  const k=e.target.closest('[data-k]');if(k){grade(csess.list[csess.i][0],k.dataset.k==='1');csess.i++;csess.open=false;renderC()}
});

/* ========= 記述式 ========= */
const len=s=>[...s.replace(/\s/g,'')].length;
function renderWMenu(){$('#wlist').innerHTML=W.map(w=>{const it=S.it[w[0]];return `<button class="card" style="display:block;width:100%;text-align:left" data-w="${w[0]}"><div class="row" style="justify-content:space-between"><span class="sm mut">${SUB[w[1]]}</span><span class="sm mut">${it?'練習 '+(it.r+it.w)+'回':'未練習'}</span></div><div style="margin-top:4px">${esc(w[2])}</div></button>`}).join('')}
$('#wlist').addEventListener('click',e=>{const b=e.target.closest('[data-w]');if(!b)return;const w=W.find(x=>x[0]===b.dataset.w);
  $('#wmenu').hidden=true;$('#wplay').hidden=false;
  $('#wplay').innerHTML=`<div class="sm mut" style="margin-top:18px">${SUB[w[1]]}・記述式</div><p class="q">${esc(w[2])}</p>
  <label for="wans" class="sm mut">あなたの答え（<span id="wlen">0</span>字／目安40字・45字以内）</label>
  <textarea id="wans" placeholder="ここに書く"></textarea>
  <div class="row" style="margin-top:12px"><button class="btn" id="wgo">採点する</button><button id="wback">一覧に戻る</button></div><div id="wres"></div>`;
  $('#wplay').dataset.id=w[0];$('#wans').focus()});
$('#wplay').addEventListener('input',e=>{if(e.target.id==='wans'){const n=len(e.target.value);$('#wlen').textContent=n;$('#wlen').style.color=n>45?'var(--ng)':''}});
$('#wplay').addEventListener('click',async e=>{
  if(e.target.closest('#wback')){$('#wplay').hidden=true;$('#wmenu').hidden=false;renderWMenu();return}
  if(!e.target.closest('#wgo'))return;
  const w=W.find(x=>x[0]===$('#wplay').dataset.id),ans=$('#wans').value.trim();if(!ans){$('#wans').focus();return}
  const hit=w[4].map(alts=>alts.some(a=>ans.includes(a)));const rate=hit.filter(Boolean).length/hit.length;
  grade(w[0],rate>=0.75&&len(ans)<=45);
  $('#wres').innerHTML=`<h3 style="margin-top:20px">キーワードチェック</h3><div>${w[4].map((alts,i)=>`<span class="kw ${hit[i]?'y':'n'}">${hit[i]?'✓':'✗'} ${esc(alts[0])}</span>`).join('')}</div>
  <h3 style="margin-top:16px">模範解答（${len(w[3])}字）</h3><p style="margin:4px 0">${esc(w[3])}</p>
  ${aiOn?'<div class="row" style="margin-top:12px"><button id="wai">AIに20点満点で採点してもらう</button></div>':''}<div id="waiout"></div>`;
  $('#wres').dataset.ans=ans;
});
$('#wplay').addEventListener('click',async e=>{
  if(!e.target.closest('#wai'))return;const w=W.find(x=>x[0]===$('#wplay').dataset.id),ans=$('#wres').dataset.ans,out=$('#waiout'),btn=$('#wai');
  btn.disabled=true;out.className='ai';out.textContent='採点中…';
  try{out.textContent=await ai('grade',{q:w[2],m:w[3],a:ans})}catch(err){out.textContent=err.message}
  btn.disabled=false});

/* ========= ルーティング ========= */
const VIEWS=['home','learn','quiz','cards','write'];
function route(){let v=location.hash.slice(1);if(!VIEWS.includes(v))v='home';
  VIEWS.forEach(x=>$('#v-'+x).classList.toggle('on',x===v));
  document.querySelectorAll('#tabs a').forEach(a=>a.toggleAttribute('aria-current',a.getAttribute('href')==='#'+v));
  if(v==='home')renderHome();if(v==='quiz'&&!sess)renderQMenu();if(v==='cards'&&!csess)renderCMenu();if(v==='write')renderWMenu();
  window.scrollTo(0,0)}
addEventListener('hashchange',route);route();
setSync('この端末に保存中');

/* ========= クラウド同期・AI ========= */
async function ai(kind,p){
  const r=await fetch('/api/ai',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({kind,id:sid,p})});
  const v=await r.json().catch(()=>({}));
  if(!r.ok)throw new Error(v.error||'AIの応答を取得できませんでした。');
  return v.text;
}
const newId=()=>Array.from(crypto.getRandomValues(new Uint8Array(24)),b=>'abcdefghijkmnpqrstuvwxyz23456789'[b%32]).join('');
function merge(o){
  for(const k in (o.it||{})){const a=S.it[k],b=o.it[k];if(!a||(b.t||0)>(a.t||0))S.it[k]=b}
  for(const f of['mins','cnt']){const x=o[f]||{};for(const d in x)S[f][d]=Math.max(S[f][d]||0,x[d]||0)}
}
async function pull(){
  const r=await fetch('/api/sync?id='+sid);
  if(!r.ok)throw new Error('sync');
  const v=await r.json();
  if(v.data)merge(v.data);
  canPush=true;saveLocal();await flush();route();
}
function renderSyncCard(){
  const el=$('#synccard');if(!el)return;
  if(!canPush||!sid){el.innerHTML='';return}
  el.innerHTML=`<h2>他の端末で続ける</h2><div class="card soft"><p class="sm" style="margin:0 0 8px">この同期コードを別の端末に入れると、進み具合が引き継がれる。<b>人に見せないこと。</b></p>
  <div style="font-family:ui-monospace,monospace;font-size:15px;word-break:break-all;margin-bottom:12px" id="mycode">${esc(sid)}</div>
  <div class="row"><input id="codein" aria-label="別の端末の同期コード" placeholder="別の端末のコードを入力" style="flex:1;min-height:44px;font:inherit;font-size:16px;border:1px solid var(--line);border-radius:12px;padding:8px 12px;background:var(--bg);color:var(--ink)"><button id="usecode">読み込む</button></div><div class="sm mut" id="codemsg" style="margin-top:8px"></div></div>`;
}
$('#synccard').addEventListener('click',async e=>{
  if(!e.target.closest('#usecode'))return;
  const c=$('#codein').value.trim().toLowerCase(),msg=$('#codemsg');
  if(!/^[a-z0-9]{16,40}$/.test(c)){msg.textContent='コードの形式が違う。';return}
  try{sid=c;localStorage.setItem(SIDKEY,sid);await pull();msg.textContent='引き継いだ。'}
  catch(err){msg.textContent='読み込めなかった。'}
});
(async()=>{
  try{
    const c=await (await fetch('/api/config')).json();
    aiOn=!!c.ai;
    if(!c.sync){setSync('この端末に保存中');return}
    if(!sid){sid=newId();try{localStorage.setItem(SIDKEY,sid)}catch(e){}}
    await pull();
    setSync('クラウドに保存中');
  }catch(e){setSync('この端末に保存中')}
})();
if('serviceWorker' in navigator){addEventListener('load',()=>navigator.serviceWorker.register('/sw.js').catch(()=>{}))}
