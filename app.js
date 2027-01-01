/* =====================================================================
   GARMENT STORE ERP  —  POS • Inventory • Online Store • Delivery Portal
   Single-file logic (app.js). Hosting: GitHub Pages (static).
   ===================================================================== */
import { initializeApp, getApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAuth, onAuthStateChanged, signInWithEmailAndPassword, signInWithCustomToken, sendPasswordResetEmail, signOut, createUserWithEmailAndPassword, setPersistence, browserSessionPersistence, browserLocalPersistence } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { getFirestore, collection, doc, onSnapshot, addDoc, setDoc, updateDoc, deleteDoc, getDoc, getDocs, writeBatch, query, where, increment } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

/* ===================== 1. CONFIG  (EDIT THESE) ===================== */
const firebaseConfig = {
  apiKey: "AIzaSyBKNbDvA1J6eyGQ4Ud6E6xt4vYViHUzyVc",
  authDomain: "rak-book-aae40.firebaseapp.com",
  projectId: "rak-book-aae40",
  storageBucket: "rak-book-aae40.firebasestorage.app",
  messagingSenderId: "542668047376",
  appId: "1:542668047376:web:c2a255a4180e65b2c3f695"
};
const APP_LOGO = "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAQDAwMDAgQDAwMEBAQFBgoGBgUFBgwICQcKDgwPDg4MDQ0PERYTDxAVEQ0NExoTFRcYGRkZDxIbHRsYHRYYGRj/2wBDAQQEBAYFBgsGBgsYEA0QGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBj/wAARCACgAKADASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwD73ZkVCzMAAOSegrnNa8W6ZpOkTate6lZ6dpsAJkv7x9kf/AQfvGsH4jeONJ8Nadey6pd+Tp1hB9qvnB5I/hjHux7V+fnxE+KviX4teMDfalI8GmwsVsdLQ/u7dOxI7ue5rv4V4dxfFuOqYbDS5MPS0nPz/lj59znzLFwy2gqtRXk9Uv1Pq7xJ+1L4PhWZPDunXuvTKPlmuWMEDH1C9SK8i1f9qX4jyXDNpnh/wxYp2/0VpiPxY15ZpVifLAfJbv71pXGmAR524GOtfteD8N+G8G+Wph1Ul3nqz8yxXGuNdVxjOy7I6Cb9p74y87X8OqP+wUn+NRp+078YycfbNAH/AHCo6811K7sIZTHG/mSDsvQVli7LNzgfSvbhwDwz8X1GF/Q7YZ9mM43c2j2hP2mPjAwwdR0EfTSoxVqP9pL4xN93U9EHrjS468YikUr1FXYphgc1suCchj8OCh/4Cjkq53mH/P1nsA/aK+MbjP8AbOjj2Glx1Kn7QvxiIz/bmlD/ALhcVeTJcALUq3Yp/wCp+SrbBw/8BRxSz3M1tVZ6v/w0H8YTx/bulf8AgripjftBfGQcjWdIb2bS468u+2D1rR0nT9a165+z6JpV3qEncW8ZYL/vN0X8TXNX4WyKlHnq4Wml5pIVPOc2m+WFSTZ3Ev7RPxnQZXU9DP10qOqE/wC0t8a4s/6doLf9wmOnw/DdrZgfF3j7wZ4XGMtDfakkky/VEJ/nW7pvgP8AZ8mUJqv7QWkySngrboqL+BavlMX/AKl4fSVCEv8ADBy/JH0eE/1gmk5Nr1djj5f2p/jTGTmfQPx0mOo0/a3+MKON58OMPT+y1H9a9asv2cPg94siP/CL/Fo3j9jC0Mp/LOa878e/su694aV5dG1qz1mIc7HQwy49uoNfKyzrw6nXVKcIQl/eg4q/q0e9Tw2eNaJv0dybTf2yPH0Mqf2l4e8M3wHUfZ2hJ/FTXrvgr9rnwlrMqWviLRtQ8OTNgfarV/tMAPuvUCvi678PXdjdvb3lrJBMhwyOMEU61iktpQQSMV9ZifDjIcfT56NFQbWkoafPzPK/1gxdCTTk3bdM/VzQfEVpqumx31peW19YzKGivbVtyMPcdq6AMCMggg9xX53fDX47aj8OLcRQxLcWbuDcWzH/AFi98eje9fZXw4+IOleKYLVtNuxPY38P2mxkzzj+KM+4PavxfiDKMVwvjaeExcuelUuoT8/5X+h9ZlWMjmlGVWkrSjuv1PkD9pvxpdan/Z+hpOwXUZ5NSuFU/eRW2RKfYYzXkHh+xyASvzGum+MBN18WLeJs7YdNt1UemQT/ADNLo8dpp2lvqN8/lQRLuZj/ACHqa/d/CzB08s4Qwsor36qdST7yk2/8kfGeIOOk8wq0Y9HypemhtQx2elaW2oajKkMMYyWbufQeprznxH43udWka3sQ1vZjjA4Z/qe30rI8UeK7vxDqWSTFaRnbDADwo9T6msHzfTFfa0aLT9pU37HzeWZIqP77Eazf3I9I+D/gH/haPxa0/wAGG/ksUuY5ZpLpIxIY1Rc9D+Ar6eH7C+mj/mouof8AgAn+Neb/ALDmlm9+O2sauVymn6SVz6NI4GPyU1+gR6cV+T8acWZjg8yeHwdXljFLSy3+aP0DLctoVKClUjds+Sl/Ye05VwPiJqB/7cU/xqUfsS6eB/yUK/8A/AJP8a+ndW8RaD4fSJ9d1qw0xJSVja8uFiDkckDcRmsv/hY/w9P/ADPPh3/wYRf/ABVfLLjbPbaYh/cv8jseT4J700fPI/YosB/zUC//APAJP8aUfsVWA/5qBf8A/gGn+NfQv/Cx/h7/AND14d/8GMX/AMVR/wALI+Hv/Q8+HP8AwYxf/FVX+u2ff8/39y/yJ/sTA/8APtHzyf2LbdPmt/iBNv7efp6uoP03CsDxJ+xl8QtRszb2XxrkltwMLYvaNaQfTbE+PzBr6qt/H3ga9uFt7TxnoE8rnaqR38RJPoBu5rfBV9pGCOox0rjr8U5pWmp16nM13Sa+6x00MBh6CapRt6H5c+Of2WPin8PbaXUL7wxBq+nx8ve6U3nhR/eZCN4/KvLEt7R12+UnBIIK9PbB6H2r9mmUckjI96+Pv2rf2etLvvD1/wDEzwJp62er2KG41Kxt1wl5CD80iqOjr1J7ivs+HOOYznHDY+mlfRSSsvmv8jz8bljkuenJ3PiFIp9OvUvtIup7C5jOUntXMbD8q+v/AITeP9e8d/Ahr/xA5mv7C7axa4xxNtAw31wea+WfBXhbxB8RfEkWieGbXz3Ybp7l/lhtY/8AnpI3YD06ntX2NoHhnS/Cfgew8HaGzS2lkCz3BGGupm5eQj0J4HtX5V9ITH5JGhRwtKMXiea7ta6j527n2Hh5hsbLEOpO/s137nCePNJttQ0QajMgFxA4UP8A3ge1eQ6lZJEpwBx6V6L8RvFdtP4kXwzp7o62TbrqRTkeYf4B9K4PUp0eFiK/ZfBbBY7DcLYaOOveV2k91FvRH5h4iYmjW4jrTwitHS9urtqzgdWuZIkYBiK9x/ZR8e3dre6nocs5I02aPVLYMfuozbJlHtyDXhOusNzV037PVy8PxykhU4SfS7pGHqNoP8xXH4yYBV8irz+1TtOL7OLvc+i4Jly4unHpLR+jO++JVmZfjIRjP+hW3/oNeaeOfEXn3Y0W0k/0W3Pzkfxyf4CvT/jLfrovjG+1IY8z7DBHFnqWIOK+dXlLuzucsSTn1r6fw+qKXDOX36U4nj5thPb53isRNaRm0vXqW/Mz0JoElUxJ70okJr6ypW6h7M+5v2DdOSHw14x8QsBunvILND3wiFj/AOhCvspLhSvqa+Wv2ObIaZ+zNbXJBDahqFxdEnuA2wf+g19GW1x8pOenNfzxxK/rGY16vn+Wh9NhbQpxifD/APwUR1I3Xi7wP4b3MRFbXF4y54yzhR/I18dQeGxIudtfR37a+rf2r+1qbHeGXTdKtrfA5wzZc5/76FeSaWgmkjggjeeVukcaF2P0A5r9M4LyXCzy6FXERWvc8nNMXUpytTOWTwouOVFObwmoGcfpXt2nfCnx9e2Ivf8AhE7yytSMm51AraR49cyEVm6p4e0rRspqni7QklHBgs5Gu3z9UG39a+hlHIOf2UZxlLstfyuebGtmLXNyNLz0/M8Xm8OtC3mRkoy8hl4INfbv7CXxi8U6p4g1H4U+KNSudSt4LM3umTXDF3hCsFeLceSvzAj05r5ih02fxHqn9neEtO1HXLhjgJa2xY/jjgfia90+Cvwo+IXw68R3fie817T/AAzf3lobRVgiF7ewRsQzbRny0Y4HLZxjpX554hV8gyzBudStGE+iur/ctT6DJaeOxk+WMGz7s8Y+O/C3gTR/7Q8U63a6fG/yxRud0szf3Y41+Z2PYAV47rniX4g/Ei1lg06yufAPhOdSj3l9EravqEZGCIoTlbZWBxuky2D0FY/hzR9I0zWW1e3guNQ1uTiTW9Wm+2Xz/SRuIx/soABUfjT4z+BfBMZt9a1hr3VXUmPS9PBubqT6qudo9Sa/lrNPEPEYip9T4foOpUf2rfkv1Z9rHIXQSqYx8q7DNJ8LaF4P8Np4c8KaVFpelx/M0aHLzN/flkPLt7ngV4b8VfjlY6O8/hbwPcJeau2Y7i/Q7orTPUKf4n/QVxmu/Ff4rftA+KpfBfw60S4sLJ0d3srR/wB/LGv3jLJxgdBgcV53aeBvEek+EpvEt14d1GDSoLn7JLezQsqJN/cJI65r9G8OfCKri8bHNeKqqdS6fI5K93tza/cjnzrir6vhXhMtjZbXRq6TK1vbl5JGklcl3djksTySfxqxd3/ydazbmx1fTr6HT73Sr23u5o1mit5IWEkiMMhlXGSCPSsya9ypGe+Px9K/svD1KMKajSastrfcfjE8DOpVdSa1ZW1effnmup/Z5Jk+P9sh/wCfC6/9ArhbyUSbsEEjjiu+/ZuUv+0bZKR96yuR/wCO1+V+LE+bh/GNfyM+34Wh7PG0fKSOg/aavPL+JdtpyMcCyimcfgQK8PMvUZr1j9px2X9oS8iJ4Sxt1Ht8prxpnO7rW3h5WvwvgH/07j+Rtm1FLHVrfzN/ey352OhpTMQpYnoM1SDE966fwV4E8VfEXxLF4d8J6TNf3knL7flSFO7yOeEXHc172Px9PDUpVaskordvRHDGg5NJI/R/4F2Y0P8AZx8H2UgVNmlxzybjtAL5cknt1rrovHg1BntPBej3PiSZMh7iJhBYwnvvuG4P0QNXGpo+kaD4YsV8farDqUNhbRxxaRbPssYhGgXc54MpGOr4X0Fec618WfH/AMSpX8O/B3Rom06I+S2rTf6PptsPReB5p9l4r+Vc44/w9atOOAXOk3ebdoLX+Z/8OfW4PJKjip1nyr8X6Io/EP4a/CCx+IGr/E340eKhqmq3ziT+yNMmNvaRbVCrGXPzvwvbrXni/tCzzXp8L/s7/C63smY7EmsLDzJW992C34kivStM/Zt+H+lbfFvx38bv4hu/vt9vufsdlH32qhO5xW7c/tZfAD4Yaf8A2P8AD/SG1RoxsWDQrNbeDI9ZGxn681rk/EtfNZRpRVTEJdI3jTX6y/IvEQpYb+FFRfeVnL/JHmenfs2ftHfFO5j1T4ha8dEtZDuI1CcySAf7MSk4/E16r4Z/Y5+GnhmNZ/EEmoeJ7lOT9qfybcH/AHF6j6mvMvEH7ZPxq8SWbyeDPA1r4fsJFLJdyW0t7Jj13YCcfSvT/hd8JZfjT4FsfG/xG+M3iHxda3o3f2VpdwbG1gcfeicR4JYHqOK+oz6nn08KqeFrxwtN6NQSv6O2v3tHk0alCVS9S835mx4i8Y/Cn4b6YNKfXvD2gxIMDT7BlDt/2zjyzfjXnw8c+JfGEvl/DD4V+JtfVjgahfQ/2fZgf3t0mCRX1B4T+C/wp8EgN4Z8B6LZTD/l4Nussx9975b9aqfFH4n+EPhZ4eGq+MRqFtp7MIkmhtWmjzjgHaML+OK/OsJ4e4GpX9tjak68/wC89P8AP8T6CHEGIw8OXDpRR87f8Ko+KevJu+I3j9NEs3O1tF8IqQ5/2XuW/wDZRXD/ABsv/AvwI+G1x4O8F6Na2HjDX4vLeUHz7y2tm4aWaZ8sHcZAAx3NJ8S/25rN7WWw+E3hiRLtgVXWtXUZh94oR39Cx/Cvk6W51fxHr9zr2vX1zf6jduZJ7q5cu8jHuSa/Z+FeFKMHGGFoqEFvZas+bx+YVajdSvNtn1z/AME+tB3eP/F3iFo9ws9PitEOP4pHLED3IWvcNZ/aM1LTr+70zxR+zn45/s+OZgJUs0uYpADw5UDGT1rjP2NbKy8MfsxeMPF2qarHo9td30ok1KTgW8cUQUPk+jMTVfSJvHNw+/wX+2z4e1VScrHq8cX5cmtcypUq+Z1+Ze7FpL4ui7xT/Eik2qcfM67/AIam+A8viW31rxF4M8Q6XrNtEYIrvUNAJkhjPVQ4yQKNH8Q/seePbC+8CaTJosZ8R3QeWzFvJbTTzk5G1yAVbPYHuajt1/atlUJaeKfhV40ixwCiguPXiug8A2nxZn+JlhF8QvgX4E0+xj3yHXdMaMyQuB8rKME5J47VjVoUKNNzpzs0r+7VXTbSUUx3bdrfgfOn7bHg7wL4FvfAuj+E9BttKufscyuIBgPChULu7s27PJ5ryP8AZojH/DSOncf8ulx/6DXoX7cGsHVf2pIdKV90elaRDHjOdrSFnP8A7LXC/s0x/wDGSGmk97W4H/jlern0Kk+A8VOq226c3r5hgJqOZ00u6Kf7URI/aQ1P/r1t/wD0E14ya9m/am+X9pTUR/06W/8A6Ca8a25OBXteHcv+MXwH/XuP5FZr/vlR+bOl8BeCtW8f+N7Xw5pIVHl+ea4cfJbxD70jew/U4r7k0248F/BL4XSafo6JZ2ESbrm6fme9k/vuerEn7qduK8q/Zg8OwW3w5u9aRAbvUrtombHIjj4C59Mkkj6Vx/xR8fve/H6Pw7BCt1/Zl3FaWVrIN0bXTsAZnH8WwHgetfgPiDnGO4t4gqZBh5NYeh8ST+Jre/z2PtsnwOFy3ARzDEq85beR61Y6TrHxM1FNW8cJdQ6MxEtp4cQkNMOokuiPbny+g712nxG1bxH4M+AniDXtBaPRF02yxa/Z4lxG5YKuMjA69AK9S0DwraadEEmXcw4YHkue5P415d+2PqkemfsqXNlH8v8AaGpW1sAOMhSZCPp8or0cp8PsupTprGR9o01aP2I+i6vzerPEzDiKriZNUfdj36v/AC9EfAOo6p4k8Yag2o+J9ZvtUuCd2+6mZ8fQE4H4V7zof7Lfim7+E0Pj5dZ0QWE2nNqKwMz+Z5aqTjGMZ4r1LTfgr8Jj+yVZ+MT4bP8Absnho37XH2uQAzeSW3bc46iu18H62H/Yp0iAk728LSAj/tk9acQ+K+Gy3Cwo8M0+WVOsqU+aKtbrY4sNklbFVH9Y2cbqxq/DHUI2/Yw0Ly3HzaBMR+KyV8hfs0fH3Vfgv42WPU5ZbjwlqbqmoW33jCegnjH94d/UV9DfDHVJP+GT/DtquQF0Jxgf7r18O2NsJdPX5R0p+EGAeaY7Oo13dSqX9PiN8/pLA0MNLuv8j9otP16w1TSrbUtNvIbuzuolnguIWDLKjDIZT6Ums6bovirw3eeH9fsIL/Tr6Mwz28wyrqf6+9fnt+y7+0BJ4D1SL4b+M73Hh26lxYXshyLCVj90n/nmx4/2TX3hFqBXgupHYg5z7g+lfVZhk1TBVnSmtVszyadeMlzH5s/tB/s66j8FvHQu7BJr7whqEh/s+9PJhPXyJD2Ydj3FedWkca2+7+HHJ9K/WfXtK0Dxr4TvfC/iewiv9MvozHLDIM89mU/wsOoNfnH8aPgnr/wf8atpLPJe6JqDY0vUsf6wMcbH9JFzz61+i8F59BReExGk0tH3S/U8rMqDnaUdj7G+FWn694Y/YH0OPw54Mt/FupXtqbqTRLqRY0uUmkJbcW44Xt3ry/U7fw8+T42/Yf1GA45m0YAgDv8AcxXvmu/DmfxJ8HNC8GWPi3XfCp0yC3AutHkCOSkQXa3qu7muPsfg98bNF1G3k0f9o/Wri1SRWeDVbJZtyg5I69xxXxFDF0+erWnJKUpN7zT++Lsek1oorocnc2vwI+CFp4c+JWheD9d0vxPf27TWGgXV9JGYgwIJmQkhQKr2f7aOv22ro+reEdPnsGYZitJWEqj/AGdwwx9u9c18YtJ0fxf+3Xe+FfHfiC50e2u9Mgh0i8TAj80p8gbPRWfdVGXS/DH7L2jvrHjV9O8UfEq4VhpukxkSW9ghyBNJnuR6/hX1+EwWU1MJB4yEq2JqRTSu9nsk9ko9WeTXeMde9OajTR5h+0XbSa58YJ/ilY3qX/h3xWi3GnXCAgxeWio9vIP4ZEI5HfNVP2aU/wCMk9L4IBtrjj/gFTanqdzqX7I8mpawEE1/41eexVF2rzATcbB2XJXpSfs1AD9pXSR/07T/APoIqeK4qHBmYYdbU4Tj9x25e3/aNGb6tGR+1WM/tO6se32WD/0E145FGWx6HvXsn7USs37S2o56mzt8/wDfJry61ti2BtzXb4Z03V4awD704m2cz9ni6i8z234BfFfS/BkU3hnxPI1vp8s32i1vMZWJz1V/Y461f17wv4Wg/a38P/EKDxPpL+HbzUor+9Kzh2tyvJO0ZLKSBjA6muO+Gfwj8RfEvxGNL0hIba2jw13qF0dsNrGf4mPckZwvU4r7w+H3w4+FPws8KjSPClmdV1dwPtGrpYfaZ5X9QxG1QOwB4r4bizhHL8uz2WbYCq416itOCV4vzb6M7sLn06+C+q4iCcY/C72ZwOp/tDahqdzLB8LfhL4x8XyknF29k9pbdexYbiPyrzf4jeBf2o/jpo9lpXijwl4Z8MaTbz/aooZb9I3Dldo3fMzHAPpX1TPcXwtt82k3oTs+s6mlrGR/uLmuZvfH3hzR3/0vxp8MtFI5Iac3TfqwrChKrGSnTV2vn+v6Hne1WyR5jY/DD49L8KoPBCXHw3jtI9N/s3zn1GdpAmwrn5Uxnmo7L4d/Hvwx8J4vBdt4L8J+IrWDTn0+OfTtb8uUgoVDFZFGTz0r0pfjL4TLbYvjZ8Owf7rWJVfz31t6b8QbvUTu03UPh94qHGF0rUvs8xHsrEjNfMVuC8DNSUsOleXO9173e7sepDO8TC15PRW6bfI+cvD3iW2+HHwksvAfxL8Pa54R1Oz02W0W51O0ItbhtrYKzLleSQBXyRoyE2iKRyBmv1aPiXwzr9u/hvxHp0umSXK7P7L8Qwq9vc+ySHKN+BBr5Y+N/wCzRaeHbmTxL4AtHt7HfuvtI5Its/8ALSI9dnt2r7Dw6weC4fx+JlK8XXak76q6v/mcOcY6rmNCEFryaKx8p6hYCaI8V9Rfs2fHfxPLoDeBte8N+I/ErWMeNOvdJtGuZCo6QSHgcdmJ46Gk+Dn7OS+JrhNf8bQzHSd+LbToyUe9IPJYjlY/p1r6mtNV8J+E7VPDWgWbyyQjH9ieGbcFY/8ArrIvAPuTmvqeLM1wuJkqOGjzSXXov6+48vAxnSi/baIwYtc+Md4C+l/Cqz0yEj5JPEGuxQyfjHEGI+mayvF/h/4w+PPBF34S8X+F/hne6XdDpFrFys0DDpJGxj4YHBrqb/xzc6UN1/8A8IT4WTHXXdVE04Huikc+1Y//AAujwwjYm+N/w7B/uRWRYD8d9fFQp4jmU4xu1rpd/lc9D20bWSf9ep4Tc+Av20PDuo6BLpOr2et6f4cwlpaWmox7biMH7sykqZeOMnmqn/C9P2sPAmseIdQ8ZfDnUruK/QizgksW+z6dJ/CyFAdygdQTzX0dY/FfQ9QnC2nxJ+Guqk/wNIbZj+O7iuvsPE+pyQll0OG8h7yaLqizDH+62K0m5puVaivxj+f+RSqq3U+EfEvxh8E/Gfwvo2k/GSPU/DHjbT98cfiiwst1uEzlVlhGHx9OVIrl5fBvw3i1V9a8bfH/AE3WLUkbk0a3nur+5UDhR5gwh7ZJOK+9PiJ4R+FfxT8LSaH4w0i50u7ALW+oS2PkzQP2YSKCCPYnmvgz4j/BLU/hp4kFlqCwXtlLlrPUbY7orlPUY6MB1WvreGm8c/qlCs6T6Rdnp/ddvwOPF4iFFe0lG6/rcwPHPjaPxtqun2uiaN/YXhPRLc2mj6Xv3tGhOWklb+KVzyxrrv2aSP8AhpfSf+va4P8A47Xms6JAhVFAFei/s0vn9prSwP8An1uD/wCOV7HiBgKeXcH46hDW1OXzMsnrPEZhTm+6K/7T8W/9p3UQvAFnbf8AoJrnfC/grXNQsYtRt/Det6hDMxWA2Nm0iyEdTu6YFdd+0zHv/aO1GXHJs7f8flNU9MtPi+vh21sNb+JzeCtHWP8A0OwkkIuCh5BEMY3AH1YivmsizrG5RwZlksvjGVWcI6Svtboo6s9DH0aGIx1ZYiTUU3qrfqe++EtX+KfhTwVDoHgP4L6T4etwfMn1LxPqKGaeXHMjqMfgO1VdY1P4valCR4r/AGgfB/hi3P3rfSpVUqPTjB/WvmvWfC2gyOw1X4teJ9Qc/eY2bEH8GlzXOP4J+HryZ/4TLXHP946Wp/8AalfL/UeKcVN1Pdg5dfZcz++cn+RtGvlkVaN2l/et+R7xqXhv4NSzmTxl+0Vda1LnLBZN+T/wIvVWC3/ZRswA/jbUrr388p/6DEK8UX4f+AX5XxhrGffSl/8AjlPX4c+CW4XxlqQPvpg/+OV0PhTizEKzx1Vf4VGK/BB/amV096MX63Z7tG37J8zbE8T3ak931GZf5pircXw9/Z41uUf2N42mimPKNFqMDFT24ZQf1rwIfDPwlj5PGV9+Om//AGylX4W+FGYH/hNrpfc6Z/8AbKx/1E4wprmo5hWv52kvuaKXEGTbToR+V0fWuj+AvHej2P2bwp8UItf0x+W0jxPCZbdx6K4L7T6EFcV718Lodf1HSX0bxboc1qIVIh86cXMYB6rFKOWj9m5HvX5+eFtCm8LXiTaB8a9X0sg8qunyMp+q+Zg19dfCv4+eGdD0SGy8WeOm1TUVyJLlNNaBX5+X5c4B9a8HMsDxtgLU8Zh1Xpt6yjHlmvPTRmtPFZNWl7XCTcJLo3dHrPxFsNY0vw3Hp/hXR5bx2jEbwwzC2G0DAUy/8s09ccmvnvVvBnxC1a2Nr4i+JEHhnTOT/ZPhe3KIo/25cruPqSTXcfE/4/eE9X0G4svC/jldN1FgFiuX097hIznk7QcE+lfI3ivQp/F1202v/HjU9RyfuHS5UQfRRIAKxwGE40xkpUsHh1Qpp2UpQ5pvzs9F+ZVSvk9J+1xk+aXZOx6Y/wANP2edHmLeIvHlxJN1drjUoVcnvnarH9aJIf2NrVSsnjK/aQdotQmYfomK8IHwb8JOc/8ACxJXPr/ZTZ/9DpzfBzwrjI8fXL/TTD/8XXuw4G4uqu9XMK6faNor7kjgq8RZI3anSiv/AAJnrt4n7I90Ctv441SEdiZi/wD6FEar22g/A+OUSeE/jzeaTNn5TvC4P/AdleRyfCTwonXxveEf9gz/AO2VD/wqvwUp/eeN9QX2Glg/+1K7qfB3FtBe5jqz/wASjL84kxzzJ5/8uo/LmR9MaPr3xM0lFHhH9ofw1r8I+7b6y6tuHoclj+tbHiLxV8TvE/gyfQPHHwk0LxPat88V94Z1BI54XH3ZEB6Eenfmvktvhx8P4Tk+OdXyP7mlAf8AtSrlh4e8J2UoWz+KvibT3/hkTT2wPwWXNQ8u4owklOSjNrW/s+V/fBr8jpWJymvHls0n/ev+aNLxT4W1uysJtTl8O61YwQkC4+2WjII8nAO7pzW5+zGSf2ntMyOPslz/AOg1VuNP+Kd14ZvLbwt8UD430gxEXmnwysLlYxySbeT5mA9VzWh+y/ET+0ppsnPFnc/h8te7xDnePzbg7M/7QjGNSNOWkb7W6p6oxwWFw+Fx1FYdtxbW9v0O5+O81r4S+J2r/EC6ginvVjt7DRoJlDIbnyyzzMp4IjXGB/eYV85aVqGq+KvH2n2M95cXd9qt9FDJNK5LyNJIASTnrya9p/bGvJJ/iRoOlJxFb6a0+PV3kOT+SiuI/ZW8NnxJ+1/4OtZE3wWly2oScZwIkLg/99ba+Y4DxlePDGGx9T4nTSXlGOiS9Xq+52ZrRg8bUp9L6+p9y+MPgH+yz4A8NR63480u30qxZ1g+13N9cBWkI6YB74NZUP7Lv7NfxT+H0mq/DO6aKNy0UGq6ZfSSqko7Ojkg4JGQa9J+O3wX0n48+FNM8L6l4outFis7s3222RJHmIUryG7Dca42bXvhD+xZ8EF8NJqlxdahMZby3s5fmutRmPy7iBwqZCjPYVzU8zxitKNaXNfuzP2NNK3KrH5xazp+s6H4/v8Awcym41Kzvn0/y4hnzZFfYAo9ziv0a+Hv7H3wxsfhro0fjjQH1HxF9nV764+1yIvmtyVAU4wucfhXzp+xv8OL34qftBax8YvE9qHstMvHu0DD5Zb6UlgB6hAc/XFfVnhHx74s8SftqeKNBm0bWLPwppmjrbWd1cWzpBc3CyhpHVyMHO7A9lNe7nHE2OrKFGFRx5VrZ2uzGnhKUW3yn5u+MdPvPD3xp1vwRbh1a11iTT4YySTjzdqjPXow5r7E/aA+Avw98B/s+RXvhHwpLL4vvrmz0yy2XMrvJPIQGwmcZ4avM/iT4C+1f8FYdM0YRsYNU1O01Y4HVQm9z9Mxmv0Mu4dIv9StPtcVtNd2rG5thIAXjONpdR9Gxn3rTM+LMfU+ryhVa5Vd2b1fmKngqKveK1PkWw+AHwj+D/7Pj+LvjsWvtUVfMuBFcvGFkI+W2hVSNzds/X0r4o1vxbaar4kvdQ0jSU0XTpZWNrp6SNJ5EY6AsxyT6mvYv219X+I+qftKN4Y8TuY9GtwjaFbw5ELxOQPM95NxwfTFeu2H/BPbQLjSbW5uPidfxSSQpJIgtIyFJUEgHPQc162S8TVMHJ4zH1pSdTZatL5GVbA05rkjFaHi37MvhbS/ib8Z7rSvElmb3SbPTZLmWMSMmWLKqcg56k19G6x4A/ZX8PeNoPCOtrY6frlyE8qymvp1Zt/3cHOATXBfseeHrHQPFfxKu7K5a8trbUF0i1uXABlSNmO7j14/Ou91fw1+zt40/aOj1vV9etdQ8cQTJGNOe/IAkhHC+X3Ix0zX80+IvHeZYzirFxo4uvToU4KypX0klfXstT38vyijHCxbppt9zyv9pX4N6F8LvC9l4y8IXN1BYS3Qs7nT7iUyhCwJV0Y89uQa8F0SHxl4lhZ/DnhrWNVjXhnsrR5VU+5AxX1h8dPD/i/4n/H3wP8ADzVoYLXwPPLLfvNbOTJOYly4kz904OAP9o1P8Yvj/a/AjxF4b8AeCvC1g8TRRyzwZMawQl9qqgXq5GTk19nwd438QYDJ8LlqgsXi6ilO8pWUYL+Z9XocWL4cwtWrKpJcsVpt1PjbUdT1PTNQew1W0urG6jP7y3uo2jdfqDg0aVa+KvE8kieG9B1XV2T7/wBit3lCexIFfbP7Rvw10v4oaV4PdEW11aXVoLT7WB+8FtKpaRSe+0Ake9Z/xj+L+lfsz+D/AA34U8B+GLFnuAzpA5KokKEAuxXlnY55NfSx+kbi8ywmHo5dg+bF1ea8HK0Y8u7v27GK4Xo0pSc3aK8j4d1463oV5JY61pl7p12gJ8m8haJ/yYCvqD4g/BP4eeCv2NI/H8lhff8ACSyafauJWvG8sTTFf4OmME16f8f9B0r4n/s1ab4hu7COLVfMsLq0bGZIzPIivEGPOCH/AEr0jx14C0bx54X0Xwrq750ewu4Li4tE6XIhXCRk9lJwT7V+YcUeN2PzRZfiOaVDlqS9rGLvdQtdead7I9XD5DCnzxUb6aH5j2Q8X6aYdf0+x1i0e3xPFqEUEiCMDneHxjH6Gvpv4B3Vp4x+KuifEK1ghttQeO5sNbghUKn2ny9yTqBwokUHIH8QNcv+1J8edQ8Q67dfCrwvFLpXh7SpPs94AnlNdOnG3b2jXsO/Wj9iy/lh+KWv6YfmhuNOExB7OkgwfyY19xnnEGZZlwpic1r0VSm4Ncqd7wlp722uqfkYYPC0qeMhSTvqvvNn9rbQpZPGGg6ysbFZrSS1Y+jRyE4/I1Z/Ye0ixtfjN4h8S6hdWtsLHS/s8LXEyx5eVxnG4jsv619EfHH4Z/8ACYQat4chiX7cjf2npZb/AJaNj50H1r4K8TeA763uWSeCWJozhkYFSD6EV9T4aJZnwzLJ4O1bDScGutr3i/Ro83iHExwmYqrUdoVEmn+aPpv41fHJvBf/AAUD8Japaams+jaZp8VjfrBLviaO4YmQ8HBIyp/4DXpH7XngXSPit8GLbUPD2o6TeeIdGnSWzCXUReaCQhXT73TlW/Cvz1fQDBGUYFgevc1VtvDV3f3i22nwXV1Ox4it0aRyfoOa+kxHCVbDqFRSSa3vsc9LH06miP0mTxN4P/ZT/ZCht9OutM1bUNPiUfZ4blGN9eyEF2baSdvJ+gArjfgj+2tqnxR+MVh4M8ReE9H0G0uYpnF6t6x2uiFlX58AZxXyPon7OXxb1mNbiHwbfWlueRcapIlmg98yMP5V1CfsvXtsofxV8Vvh5oAH3o21ZZ5B68J/jXzmMpZdhaU6mJxMebyd/wAFc7IOc3aMT7M1/StAu/29PCvjwanpTQWvhi7R5/tce0TLIEjGc9drtXlf7QXx+k+Hn7aPgbU9Jv4b3RtO0ww6nHbSiRJYp5f3g+U4LAKpHuK8YsfgR+z9Z4/4Sj9pnS8j70en2+fyJJ/lWwPAP7FGloBc/FrXdXYdSoZQf++Y/wCtfN/2zgIw9p784/3acr/ikdHsZ3tt8z6J/aw8G+GPi98CY/EHh7WdJl1/RYv7Q091u4w81uRl48bs524IHqK/Ns654izn/hINW/8AAuT/ABr6psbX9g+yk/f32u3R9Xe6I/QCultdX/4J+xKA2mzvx/y0gu2rbKOJ6EouFXCVrdOaFhVcNJbSX3m/+ybDpmh/s52lze6rYw3eoX893Ik1yiP97aCdxz0FSab8D/hL4Y+LUvxR1Hxr9qvku3vwLm+hWGORiTuODk4zxWKdb/YGk+W30/T0z/z1t7of1pyH9h27bZEPDKZ/56G4T+Zr8QzbCVqeY4rEUniIKs3zctJNNdr3PoMPiIypwg0ny7XZR8Q/tMeCpP2nvDUFpfifw5p0Vxa3WqKDsM0wADL/ALK7Rz7muz8bfCL4c/EP4m6V8U9W8XQtaWcMe+OO4j+z3CxkshLk5A55rEXwT+x3qgK2knhT5hx5epvGfyLAVHcfs/8A7PGrRbNLlTawwFstdJH4LuIrjnLKsNOjLASr4ecYODbp3um23163OynGtWuqijJXutTmfiP+0x4ZH7QPhC20i6N54c0O+abULyHJSR2Qx/J/eVA2c16J8R/hf8PPjhfaD4vufGEX2PT4ypNrcRslxEW3bWJPye9ef6n+yL8PLiEnSNc1+zLDgb47hP5DP515/rX7IXiq0jf/AIRzxdZ3seCRDdJJalj6cZWvepYLhxvDPKswdCrTi43lG173bvdebCVHHJSdehzReujPYvGXxX8LeKfjF4L+E/hbUrSbTrbUorvUrtJALeNLddyRBjweVGfoK2/iJ8abXwP8ePA2m/2pbz6PqSTxakYZldYy7KI3JB4Kkfka+JfFXwo8eeClY+IPDd5bwr0uYR5sJ+jrkfnXIG3Lc5L9sk5r7LBeEWBx0aUsNXVSnGMk7Wd5TveTa2eq+5HlVc6q0eaM4crbXlouh9U/tfeBdKl1mz+Jnh690+4NwRZ6mltOjneB+7lwDnkcH6CnfsX6HIfGXiLXTGfLhs47RG9XkcHH5Cvl+w0+4ub6GGJJZpZHCJEgLM7E4AA7mv0t/Zy+GL+CfDWjeGbuNBqcrf2rq+3nY5HyRk+w4r1+I8tq8PcJw4dr1faVq8lCPfkvdv5WOfBzWJxrxMVaMU5P1PofxT4d/tiGC8tsJf2beZA/r6rn3ryn4l/Dnw78RPDFwNPsra08TRjcVYBDK2OVPvXu3Uc1zPinwZY+I4vMWV7K9UfJcw8EfX1rllTx+VY9Zvk7XtftRe00v1/M5KtHD4+j9Uxvw9Hu4n5qeLfA2seGNYltb/R/s9zGceVexnbn1A6MK5qTV/iBbwNbWniy+02DvFpii1X/AMcAJ/OvvjxNofxF06xay1zw7p3jTSlGB58QZwPr94V45qnhn4d3M7G/+GviDS5ifmWyuvlH0DdK+/j4xZPXgo8Q4GcZrslJfdc8yjwPm1FNZbWjUj62fzPkS+0jVdSkMmpaxqd6xOSbm5kkz+ZqgPCEAP8AqQT6kda+tB4E+GTfN/YPjfHtLF/hUieAPhc3H/CP+Ov+/sX+FenhvF3gKmrQpSj/ANw1/mVLhDifrC//AG8fJQ8Jxgf6kfiKD4WXjEQ/Ba+u1+Hfws7+HfHn4Sw/4VOnw4+FTdPDvj7/AL+w/wCFehDxk4F7yX/bn/BMHwjxKt6X/kyPj3/hF+f9WP8Avmmt4X/6ZgfhX2R/wrb4VY58N+Pj/wBtYf8ACl/4Vl8Kjz/wjfj3/v8AQf4Vq/GPgR/bf/gP/BEuFeJP+fX/AJMj4vfwuM58rH4VC3hjByEIP0r7Ub4Y/Cn/AKFvx/8A9/oP8Kgb4X/Chxg+G/H4/wC2sH+FZT8XeAnvJ/8AgBpHhfiNb0vxR8Uv4Z6/J+lVzoMsXMbuhHOVOD+lfaj/AAo+EzHnw/4/H/baD/Cqsvwl+EnP/Eh8fg/9dof8K86v4o8AVFZ8z/7c/wCCdtPhjiFf8uvxR8eQT+JNOObHXtTtz28q5df5Gtqy+I3xU00/6J451wD0e5Zx/wCPZr6dl+D3wkYZ/sPx9z/03h/wqs3wa+EgGf7G8eH2M8Q/pXzeL478Pa2rpSf/AHDX+Z6tHh/iGO0Wv+3jwu1+O3xkt4Whl8UPdROMMlzbxyBx6HK81i22n+JviX4uVNK8Nx3WqzYUw6Ta+WrH+8wHyj68V9Pab8MPhbbTgaf8MfEGszA/Kt/dkoT7qvWvY/CvgH4i31gunaB4b0zwLozDDG1hEb7fr9415dPxDyfAtvhrLnKo+rSjFeqV2dNTh7HzX/ClWUIru7v5HlXwl+B+mfDC/tta8RrBrnjmXiw0q3Aki05j/G57uP0r7I8BeFZ/D2iPPqMhm1S8bzbmQHPP90fSq3gf4Z6H4KhNxFvvdQcfPeT8ufp6V24XArxKGHx2YY15tnE+as1ZJbRXZIxxNfD0aP1TBfB1b3k/8j//2Q==";
const APP_VERSION = "v1.3.1";
const OWNER_EMAIL = "rakeshbairagya707@gmail.com";        // SOFTWARE OWNER / SUPER ADMIN email (Firebase Email/Password account; must match firestore.rules)
const STAFF_DOMAIN = "staff.garmentpos.app";    // internal fake-email domain used for Login-ID based staff accounts
const SUPER_ADMIN_EMAIL = OWNER_EMAIL.trim().toLowerCase();   // only this account sees the Admin / Subscription panel
let REMIND_DAYS = 5;                          // show "subscription expiring" reminder this many days before expiryDate
const FEATURES = [['pos', 'POS Billing'], ['barcode', 'Barcode Printing'], ['inventory', 'Inventory Management'], ['online', 'Online Store Link'], ['whatsapp', 'WhatsApp Receipt & Alerts'], ['staff', 'Multi-Staff Management'], ['reports', 'Advanced Reports'], ['gst', 'GST Reports'], ['scan', 'Camera Barcode Scan'], ['onlinepay', 'Online Pay QR (customer & supplier)'], ['returns', 'Online Returns'], ['gateway', 'Payment Gateway (Razorpay / Cashfree)']];
const NEWF = ['gst', 'scan', 'onlinepay', 'returns'];                // added later: plans saved before this keep them switched ON until you untick them
const featVal = (f, k) => f && f[k] === undefined ? NEWF.includes(k) : !!(f && f[k]);
const allFeat = on => Object.fromEntries(FEATURES.map(([k]) => [k, on]));
const DEFAULT_PLANS = [                         // used until you save your own plans on the "Subscription Plans" page
  { name: 'Trial', days: 7, price: 0 }, { name: 'Monthly', days: 30, price: 499 }, { name: 'Quarterly', days: 90, price: 1299 },
  { name: 'Half-Yearly', days: 180, price: 2499 }, { name: 'Yearly', days: 365, price: 4499 }
].map(p => ({ ...p, features: allFeat(true), maxProducts: 0, maxStaff: 0, active: true }));
const PLANS = DEFAULT_PLANS.map(p => ({ ...p }));   // replaced live by the Firestore "plans" collection
const PAYMENT = {                               // shown on the Renew screen (EDIT / fill these)
  upiId: '',                                    // e.g. 'yourname@upi'
  qrImage: '',                                  // URL of your UPI QR image (optional)
  bankInfo: '',                                 // e.g. 'A/C Name: ...\nA/C No: ...\nIFSC: ...'
  supportWhatsapp: '',                          // your WhatsApp number with country code, e.g. '919XXXXXXXXX'
  gateway: { provider: 'razorpay', enabled: false }   // future: 'razorpay' | 'cashfree' — see payWithGateway() hook below
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

/* ===================== 2. HELPERS ===================== */
const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const num = v => Number(v) || 0;
const money = n => '₹' + num(n).toLocaleString('en-IN', { maximumFractionDigits: 2 });
const sum = (a, f) => a.reduce((s, x) => s + num(f(x)), 0);
const pad = n => String(n).padStart(2, '0');
const dkey = (d = new Date()) => { d = new Date(d); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };
const today = () => dkey();
const addDays = (k, n) => { const d = new Date(k + 'T00:00:00'); d.setDate(d.getDate() + n); return dkey(d); };
const fdt = ts => ts ? new Date(ts).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }) : '-';
const val = id => { const e = document.getElementById(id); return e ? e.value : ''; };
const chk = id => { const e = document.getElementById(id); return !!(e && e.checked); };
const SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'FREE'];
const sizeLabel = s => s === 'FREE' ? bizOf().free : s;
const stockOf = it => Object.values(it?.sizeStock || {}).reduce((a, v) => a + num(v), 0);
/* ---- Product variants: a variant's stock lives in sizeStock under its own id (e.g. "vk3x9a"); its details are in item.variants[] ---- */
const variantsOf = it => Array.isArray(it?.variants) ? it.variants : [];
const vOf = (it, key) => variantsOf(it).find(v => v.id === key);
const vLabel = (it, key) => vOf(it, key)?.label || sizeLabel(key);
const priceOf = (it, key) => { const v = vOf(it, key); return v && num(v.price) > 0 ? num(v.price) : num(it?.price); };
const mrpOf = (it, key) => { const v = vOf(it, key); const m = v && num(v.mrp) > 0 ? num(v.mrp) : num(it?.mrp); return m || priceOf(it, key); };
const costOf = (it, key) => { const v = vOf(it, key); return v && num(v.cost) > 0 ? num(v.cost) : num(it?.cost); };
const keysOf = it => [...SIZES, ...variantsOf(it).map(v => v.id)];
const stockKeys = it => keysOf(it).filter(k => num(it?.sizeStock?.[k]) > 0);
const lineLbl = (l, it) => l.vlabel || (it ? vLabel(it, l.size) : sizeLabel(l.size));
const IN = 'w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 bg-white';
const BTN = 'px-3 py-2 rounded-lg text-sm font-semibold transition';
const BP = BTN + ' bg-indigo-600 text-white hover:bg-indigo-700';
const BG = BTN + ' bg-slate-100 text-slate-700 hover:bg-slate-200';
const BR = BTN + ' bg-red-50 text-red-600 hover:bg-red-100';
const BGR = BTN + ' bg-emerald-600 text-white hover:bg-emerald-700';
const LBL = 'block text-xs font-semibold text-slate-600 mb-1';
const genSku = () => 'G' + Date.now().toString(36).toUpperCase().slice(-6) + Math.floor(Math.random() * 90 + 10);
const base = () => {                                                // https://user.github.io/rak-book/  (sub-path safe, no query / hash, never double slashes)
  let p = location.pathname.replace(/\/{2,}/g, '/').replace(/index\.html?$/i, '');
  if (!p.endsWith('/') && !/\.[a-z0-9]+$/i.test(p)) p += '/';
  return location.origin + p;
};
const wa = (phone, text) => 'https://wa.me/' + (String(phone || '').replace(/\D/g, '').replace(/^(\d{10})$/, '91$1')) + '?text=' + encodeURIComponent(text);

function toast(msg, type = 'ok') {
  const c = { ok: 'bg-emerald-600', err: 'bg-red-600', info: 'bg-indigo-600' }[type] || 'bg-slate-800';
  const d = document.createElement('div');
  d.className = `${c} text-white px-4 py-2 rounded-lg shadow-lg text-sm`;
  d.textContent = msg; $('#toasts').appendChild(d);
  setTimeout(() => d.remove(), 4000);
}
const busy = on => $('#loader').classList.toggle('hidden', !on);
function authMsg(c) {
  if (/wrong-password|invalid-credential|user-not-found|invalid-email/.test(c)) return 'Invalid ID or password';
  if (c.includes('too-many')) return 'Too many attempts. Try again later.';
  if (c.includes('network')) return 'Network error. Check internet.';
  if (c.includes('email-already')) return 'This Login ID already exists';
  if (c.includes('operation-not-allowed')) return 'Enable Email/Password sign-in in Firebase Authentication';
  return 'Auth error: ' + c;
}
const friendly = e => e?.code === 'permission-denied' ? 'Permission denied (check Firestore rules / your permissions)' : e?.code?.startsWith('auth/') ? authMsg(e.code) : (e?.message || 'Something went wrong');
async function run(fn) { busy(true); try { return await fn(); } catch (e) { console.error(e); toast(friendly(e), 'err'); } finally { busy(false); } }

function modal(title, body, wide) {
  closeModal();
  const m = document.createElement('div');
  m.id = 'modal'; m.className = 'fixed inset-0 z-50 bg-black/50 flex items-end sm:items-center justify-center sm:p-4';
  m.innerHTML = `<div class="bg-white w-full ${wide === 'xl' ? 'sm:max-w-6xl' : wide ? 'sm:max-w-4xl' : 'sm:max-w-lg'} max-h-[92vh] overflow-y-auto rounded-t-2xl sm:rounded-2xl shadow-xl">
    <div class="flex items-center justify-between px-4 py-3 border-b sticky top-0 bg-white z-10"><h3 class="font-bold text-lg">${title}</h3><button onclick="A.closeModal()" class="text-3xl leading-none px-2 text-slate-500">&times;</button></div>
    <div class="p-4">${body}</div></div>`;
  document.body.appendChild(m);
}
function closeModal() { const m = $('#modal'); if (m) m.remove(); }
function csvDownload(name, head, rows) {
  const q = v => '"' + String(v ?? '').replace(/"/g, '""') + '"';
  const t = '\ufeff' + [head, ...rows].map(r => r.map(q).join(',')).join('\r\n');
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([t], { type: 'text/csv;charset=utf-8' }));
  a.download = name + '.csv'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
function copyText(t) { (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(() => toast('Link copied')).catch(() => prompt('Copy this link:', t)); }
function copyVal(t) { (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(() => toast('Copied')).catch(() => prompt('Copy this:', t)); }

/* ---- localStorage helpers, Print Settings, POS display options ---- */
const LS = { get(k, d) { try { const v = JSON.parse(localStorage.getItem(k)); return v === null || v === undefined ? d : v; } catch (e) { return d; } }, set(k, v) { try { if (k === 'printSettings') psSplitSave(v); localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } } };
const DEF_PS = { paper: '', header: '', footer: 'Thank You! Visit Again', autoPrint: true, bcMode: 'die', bcSize: '50x25', bcCw: 50, bcCh: 25, bcCols: 2, bcGapH: 2, bcGapV: 2, bcMT: 8, bcML: 8, bcA4Cols: 3, bcFields: { store: true, name: true, variant: true, code: true, mrp: true, price: true } };
/* print settings live in ONE object (PS) but are stored in two independent keys: rak_print_invoice (invoice) and rak_print_barcode (barcode);
   the legacy key "printSettings" is still written so older code / devices keep working. Every save goes through LS.set → psSplitSave. */
const PS_INV_KEYS = ['paper', 'autoPrint', 'header', 'footer', 'nameSize', 'nameAlign', 'tpl', 'bdr', 'w58'];
function psSplitSave(v) { try { const inv = {}, bc = {}; Object.keys(v || {}).forEach(k => { (PS_INV_KEYS.includes(k) ? inv : bc)[k] = v[k]; }); localStorage.setItem('rak_print_invoice', JSON.stringify(inv)); localStorage.setItem('rak_print_barcode', JSON.stringify(bc)); let u = {}; try { u = JSON.parse(localStorage.getItem('rak_unified_config')) || {}; } catch (e) { } u.v = 1; u.ts = Date.now(); u.print = v; localStorage.setItem('rak_unified_config', JSON.stringify(u)); } catch (e) { } }
let PS = { ...DEF_PS, ...LS.get('printSettings', {}), ...LS.get('rak_print_invoice', {}), ...LS.get('rak_print_barcode', {}), ...((LS.get('rak_unified_config', {}) || {}).print || {}) }; PS.bcFields = { ...DEF_PS.bcFields, ...(PS.bcFields || {}) };
const VIEW = { item: true, qty: true, sno: true, img: true, mrp: true, pur: false, free: false, sell: true, disc: true, net: false, netpre: false, bar: false, total: true, profit: false, order: [], fixed: 0, ...LS.get('posView', {}) };   // POS "Display" tick marks
const normPaper = f => ({ thermal: '80', '80': '80', '58': '58', a4: 'a4', a5: 'a5' }[String(f).toLowerCase()] || '80');
const paperSize = () => normPaper(PS.paper || S.settings.invoiceFormat);
const paperOpts = cur => [['58', '58mm Thermal'], ['80', '80mm Thermal'], ['a4', 'A4'], ['a5', 'A5']].map(([v, l]) => `<option value="${v}" ${normPaper(cur) === v ? 'selected' : ''}>${l}</option>`).join('');
const itemHay = i => [i.name, i.alt, i.hsn, i.sku, i.brand, i.category, i.color, ...variantsOf(i).map(v => v.label + ' ' + (v.barcode || ''))].join(' ').toLowerCase();
const itemOf = l => S.items.find(i => i.id === l.itemId);
/* strict, case-insensitive "starts with" search: product name (or an alternate name) must BEGIN with the typed text;
   barcodes match on their start only when the text contains a digit, so typing "T" never lists "Shirt" / "Cotton" */
const itemPrefix = (i, q) => {
  q = String(q || '').trim().toLowerCase(); if (!q) return true;
  if (String(i.name || '').trim().toLowerCase().startsWith(q)) return true;
  if (String(i.alt || '').split(/[,;\n]/).some(a => a.trim().toLowerCase().startsWith(q))) return true;
  if (/\d/.test(q)) { if (String(i.sku || '').toLowerCase().startsWith(q)) return true; if (variantsOf(i).some(v => String(v.barcode || '').toLowerCase().startsWith(q))) return true; }
  return false;
};
/* ---- unique 4-digit barcodes (1001-9999) for products and variants ---- */
const usedCodes = (skipId = '', extra = []) => { const s = new Set(extra.filter(Boolean).map(x => String(x).trim().toLowerCase())); S.items.forEach(i => { if (i.id === skipId) return; if (i.sku) s.add(String(i.sku).toLowerCase()); variantsOf(i).forEach(v => v.barcode && s.add(String(v.barcode).toLowerCase())); }); return s; };
const genBarcode = used => { for (let n = 0; n < 400; n++) { const c = String(1001 + Math.floor(Math.random() * 8999)); if (!used.has(c)) return c; } for (let n = 1001; n <= 9999; n++) { const c = String(n); if (!used.has(c)) return c; } throw new Error('All 4-digit barcodes (1001-9999) are already used'); };
/* second line of defence: ask Firestore (this store's items only) so a barcode added from another device a second ago is caught too */
async function skuTaken(sku, selfId) {
  const code = String(sku || '').trim(); if (!code) return false;
  const snap = await getDocs(query(scol('items'), where('sku', '==', code)));
  return snap.docs.some(d => d.id !== selfId);
}
function checkBarcode(code, old, used, what = 'Barcode') {
  code = String(code || '').trim();
  if (!code) throw new Error(what + ' is required');
  if (!/^[A-Za-z0-9._\-\/ ]{1,40}$/.test(code)) throw new Error(what + ' may contain only letters, numbers and - . _ / (max 40 characters)');
  if (used.has(code.toLowerCase())) throw new Error(what + ' ' + code + ' is already used by another product / variant');
  used.add(code.toLowerCase()); return code;
}


/* ---- Multi-store helpers: each shop's data lives ONLY under stores/{SID}/... (strict isolation) ---- */
let SID = '';                                                      // active store id (set at login, or from the ?store= link)
const scol = n => collection(db, 'stores', SID, n);                // store-scoped collection
const sdoc = (n, id) => doc(db, 'stores', SID, n, id);             // store-scoped document
const storeLink = (id = SID) => base() + '?store=' + encodeURIComponent(String(id || '').trim());   // unique Customer Online Store link
const slugify = s => String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 24) || 'store';
const rndStr = n => { const c = 'abcdefghjkmnpqrstuvwxyz23456789', a = new Uint32Array(n); crypto.getRandomValues(a); return [...a].map(x => c[x % c.length]).join(''); };
const genPw = () => { const c = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789', a = new Uint32Array(10); crypto.getRandomValues(a); return [...a].map(x => c[x % c.length]).join(''); };
const expMs = k => new Date(k + 'T23:59:59').getTime();           // expiry = end of the expiryDate day
const subState = st => (!st || !st.licenseId || st.status === 'blocked') ? 'blocked' : (st.status === 'expired' || num(st.expiryMs) < Date.now()) ? 'expired' : 'active';
const daysLeft = st => Math.ceil((num(st?.expiryMs) - Date.now()) / 86400000);
const stateChip = x => `<span class="chip ${{ active: 'bg-emerald-100 text-emerald-700', expired: 'bg-amber-100 text-amber-700', blocked: 'bg-red-100 text-red-700' }[x] || 'bg-slate-100'}">${x}</span>`;

async function compressImage(file, max = 640, maxBytes = 80000) {
  const url = URL.createObjectURL(file);
  const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = url; });
  let scale = Math.min(1, max / Math.max(img.width, img.height)), out = '';
  for (let tries = 0; tries < 8; tries++) {
    const c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(img.width * scale)); c.height = Math.max(1, Math.round(img.height * scale));
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    let q = .8;
    do { out = c.toDataURL('image/webp', q); if (!out.startsWith('data:image/webp')) out = c.toDataURL('image/jpeg', q); q -= .1; } while (out.length * .75 > maxBytes && q > .3);
    if (out.length * .75 <= maxBytes) break;
    scale *= .8;
  }
  URL.revokeObjectURL(url);
  return out;
}

/* ===================== 3. PERMISSIONS ===================== */
const VIEW_PERMS = [['canViewDashboard', 'Dashboard'], ['canViewInventory', 'Inventory'], ['canViewPOS', 'POS Billing'], ['canViewOrders', 'Online Orders'], ['canViewDelivery', 'Delivery Boys'], ['canViewSuppliers', 'Suppliers (মহাজন)'], ['canViewDue', 'Customer Due (বাকি)'], ['canViewExpenses', 'Expenses & Cashbook'], ['canViewReports', 'Reports'], ['canViewUsers', 'Users & Permissions (view only)']];
const SEE_PERMS = [['canViewCostPrice', 'See Cost / Purchase / Wholesale price'], ['canViewProfit', 'See Profit, Margin & P&L']];
const DO_PERMS = [['canCreateEditStock', 'Create / Edit stock'], ['canDeleteRecords', 'Delete records'], ['canCreateBill', 'Create bills / returns'], ['canManageOrders', 'Manage online orders'], ['canCollectDue', 'Collect customer due'], ['canManageExpenses', 'Manage expenses'], ['canExportData', 'Export data (CSV)']];
const ALL_KEYS = [...VIEW_PERMS, ...SEE_PERMS, ...DO_PERMS].map(x => x[0]);
const ROLES = ['Billing Only', 'Stock Only', 'Full Access', 'Manager', 'Staff', 'Delivery Boy'];
function preset(role) {
  const o = {}; ALL_KEYS.forEach(k => o[k] = false);
  const on = (...k) => k.forEach(x => o[x] = true);
  if (role === 'Manager' || role === 'Full Access') { ALL_KEYS.forEach(k => o[k] = true); o.canViewUsers = false; }
  else if (role === 'Billing Only') on('canViewDashboard', 'canViewPOS', 'canViewDue', 'canCreateBill', 'canCollectDue');
  else if (role === 'Stock Only') on('canViewDashboard', 'canViewInventory', 'canViewSuppliers', 'canCreateEditStock');
  else if (role === 'Staff') on('canViewDashboard', 'canViewInventory', 'canViewPOS', 'canViewOrders', 'canViewDue', 'canCreateBill', 'canCollectDue', 'canManageOrders');
  return o;
}
const isOwner = () => !!S.user?.isOwner;
const can = k => isOwner() || S.user?.permissions?.[k] === true;

/* ===================== 4. STATE ===================== */
const DEF_SETTINGS = { storeName: 'My Store', tagline: '', address: '', phone: '', email: '', gstin: '', deliveryCharge: 50, freeDelivery: 1000, pickup: true, whatsapp: '', footer: 'Exchange within 7 days with bill. No cash refund.', invoiceFormat: 'thermal', lowStock: 5, upiId: '' };
const S = {
  user: null, page: 'dashboard', settings: { ...DEF_SETTINGS }, loaded: {},
  items: [], customers: [], suppliers: [], sales: [], returns: [], purchases: [], expenses: [], orders: [], users: [], duePays: [], supPays: [], retReqs: [], settles: [], cash: {},
  pos: { cart: [], cust: '', billDisc: 0, discType: '₹', q: '', payMode: 'Multi', pay: { cash: 0, upi: 0, card: 0 }, exch: 0, tendered: 0, showProfit: false, colOpen: false, charges: [], date: '', memo: '', editId: '', orig: null }, bc: null, flt: {},
  inv: { q: '', cat: '' }, ordF: 'Pending', expTab: 'exp', cashDate: today(), dueQ: '', userF: 'all',
  rep: { tab: 'sales', from: addDays(today(), -30), to: today() },
  chart: null,
  store: null, isSuper: false, lock: null, stores: [], renewReqs: [], adm: { q: '' }, renewReqId: '', waPub: {}, waCfg: {}, plansFromDb: false, payF: 'All', payQ: '', exF: '7'
};
const A = window.A = {};
window.val = id => { const e = document.getElementById(id); return e ? e.value : ''; };   // inline onclick handlers (invoice preview Print / Set as Default) call val()
const params = new URLSearchParams(location.search);
const hashRoute = (() => {                                          // also understands  #store=ID   #/store/ID   #/shop/ID   #shop=ID
  try {
    const h = String(location.hash || '').replace(/^#\/?/, '').trim(); if (!h) return {};
    const m = h.match(/^(?:store|shop|s)\/([^\/?&#]+)/i), q = new URLSearchParams(h.includes('=') ? h.replace(/^[^?]*\?/, '') : '');
    return { store: m ? decodeURIComponent(m[1]) : (q.get('store') || q.get('shop') || q.get('s') || ''), view: q.get('view') || '' };
  } catch (e) { return {}; }
})();
const storeParam = (params.get('store') || params.get('shop') || params.get('s') || hashRoute.store || '').trim().replace(/\/+$/, ''); // ?store=ID  ?shop=ID/slug  ?s=ID  #store=ID
const view = params.get('view') || hashRoute.view || (storeParam ? 'shop' : 'admin');
if (view === 'shop' || view === 'receipt') SID = storeParam;
let unsubs = [], dunsubs = [], subTimer, lastKey = '';            // unsubs = session listeners, dunsubs = store-data listeners

/* ===================== 5. BOOT ===================== */
try { const c = JSON.parse(localStorage.getItem('storeCache') || '{}'); if (c.storeName) S.settings.storeName = c.storeName; } catch (e) { }
/* boot moved to the end of this file (section 23) so every const below is initialised first */

/* ===================== 6. AUTH ===================== */
async function handleUser(u) {
  unsubs.forEach(f => f()); unsubs = []; dunsubs.forEach(f => f()); dunsubs = []; S.loaded = {}; clearInterval(subTimer); lastKey = '';
  if (!u) { S.user = null; S.store = null; S.isSuper = false; S.lock = null; SID = ''; return renderLogin(); }
  busy(true);
  try {
    const email = (u.email || '').toLowerCase();
    S.isSuper = email === SUPER_ADMIN_EMAIL; S.store = null; S.lock = null; SID = '';
    if (S.isSuper && await need2fa()) { busy(false); return renderAdmin2fa(() => handleUser(auth.currentUser)); }
    if (email.endsWith('@' + STAFF_DOMAIN)) {
      // Staff / Delivery Boy: find their store through uid_map
      const m = await getDoc(doc(db, 'uid_map', u.uid));
      if (!m.exists() || !m.data().storeId) throw new Error('This account is not linked to any user');
      SID = m.data().storeId;
      const ud = await getDoc(sdoc('users', m.data().userId));
      if (!ud.exists() || !ud.data().active) throw new Error('Account is inactive or removed');
      S.user = { id: ud.id, ...ud.data() };
      const sd = await getDoc(doc(db, 'stores', SID));
      if (!sd.exists()) throw new Error('Invalid or Blocked License - Contact Support');
      S.store = { id: sd.id, ...sd.data() };
    } else {
      // Shop owner (bound to ownerEmail of a license)  and/or the Super Admin
      const qs = await getDocs(query(collection(db, 'stores'), where('ownerEmail', '==', email)));
      if (!qs.empty) { S.store = { id: qs.docs[0].id, ...qs.docs[0].data() }; SID = S.store.id; }
      else if (!S.isSuper) throw new Error('Invalid or Blocked License - Contact Support');
      S.user = S.store ? { id: 'owner', name: S.store.ownerName || 'Owner', role: 'Owner', isOwner: true, permissions: {} } : { id: 'super', name: 'Super Admin', role: 'Super Admin', isOwner: false, permissions: {} };
    }
    S.user.isDelivery = S.user.role === 'Delivery Boy';
    if (view === 'delivery' && !S.user.isDelivery) throw new Error('This link is only for Delivery Boy accounts');
    if (view === 'staff' && (S.user.isOwner || S.user.isDelivery || !S.store)) throw new Error('This link is only for Staff accounts');
    if (S.store && !S.user.isOwner && !S.user.isDelivery && !S.isSuper) {          // staff: shop subscription + plan must allow multi-staff
      if (subState(S.store) !== 'active') throw new Error('Shop subscription is not active - contact the shop owner');
      if (!featOn('staff')) throw new Error("Multi-Staff feature is not enabled in this shop's plan");
    }
    unsubs.push(onSnapshot(collection(db, 'plans'), plansSnap, e => console.warn('plans', e.message)));
    if (S.isSuper) { S.page = 'admin'; startSuper(); }
    if (S.store) watchStore(); else enterStore();
  } catch (e) { console.error(e); await signOut(auth); toast(friendly(e), 'err'); }
  finally { busy(false); }
}

const waOn = k => !!(S.waPub?.endpoint && S.waPub?.toggles?.[k]);                 // feature switched ON by the admin AND a relay endpoint exists
const waPhone = p => String(p || '').replace(/\D/g, '').replace(/^(\d{10})$/, '91$1');
const relayUrl = c => String((c && (c.relay || (c.provider === 'meta' ? '' : c.endpoint))) || '').trim();
/* Public relay call. Shop / login browsers NEVER receive the API key — the relay (Apps Script / your gateway) keeps it server-side. */
async function waRelay(p, url) {
  const u = url || S.waPub?.endpoint; if (!u) throw new Error('OTP / WhatsApp service is not configured');
  const r = await fetch(u, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(p) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || j.ok === false) throw new Error(j.error || 'Service error (' + r.status + ')');
  return j;
}
function loginForm(m) {
  return `<form onsubmit="event.preventDefault();A.login()" class="space-y-3">
    <div><label id="lgL" class="${LBL}">${m === 'o' ? 'Owner Email' : view === 'staff' ? 'Phone Number (Login ID)' : 'Login ID / Phone'}</label><input id="lgId" type="${m === 'o' ? 'email' : 'text'}" class="${IN}" autocomplete="username" required></div>
    <div><label class="${LBL}">Password</label><input id="lgPw" type="password" class="${IN}" autocomplete="current-password" required></div>
    <button class="${BP} w-full py-3">Login</button>${m === 'o' ? '<div class="text-center"><button type="button" class="text-xs text-indigo-600 underline" onclick="A.forgotPw()">Forgot password?</button></div>' : ''}</form>`;
}
function renderLogin() {
  const dv = view === 'delivery', sv = view === 'staff', single = dv || sv, m0 = single ? 's' : 'o';
  S.loginMode = m0;
  const tabs = [['o', 'Owner'], ['s', 'Staff']];
  $('#app').innerHTML = `<div class="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-indigo-600 to-slate-800">
  <div class="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6">
    <div class="text-center mb-4"><div class="text-4xl">${dv ? '🛵' : sv ? '🧑‍💼' : '👗'}</div><h1 class="text-xl font-bold mt-1">${esc(S.settings.storeName)}</h1>
    <p class="text-sm text-slate-500">${dv ? 'Delivery Boy Portal' : sv ? 'Staff Login' : 'Owner / Staff Login'}</p></div>
    ${single ? '' : `<div id="lgTabs" class="flex bg-slate-100 rounded-lg p-1 mb-4 text-sm font-semibold">${tabs.map(([k, l]) => `<button data-m="${k}" onclick="A.loginTab('${k}')" class="flex-1 py-2 rounded-md ${k === m0 ? 'bg-white shadow' : 'text-slate-500'}">${l}</button>`).join('')}</div>`}
    <div id="lgForm">${loginForm(m0)}</div>
    ${OWNER_EMAIL === 'owner@example.com' || firebaseConfig.apiKey === 'YOUR_API_KEY' ? '<p class="text-xs text-amber-600 mt-3">⚠ Setup needed: edit firebaseConfig and OWNER_EMAIL at the top of app.js.</p>' : ''}
  </div></div>`;
}
A.loginTab = m => {
  S.loginMode = m;
  document.querySelectorAll('#lgTabs button').forEach(b => b.className = 'flex-1 py-2 rounded-md ' + (b.dataset.m === m ? 'bg-white shadow' : 'text-slate-500'));
  $('#lgForm').innerHTML = loginForm(m);
};
A.login = () => run(async () => {
  const id = val('lgId').trim(), pw = val('lgPw');
  if (S.loginMode === 'o') { await setPersistence(auth, browserLocalPersistence); await signInWithEmailAndPassword(auth, id, pw); }
  else {
    await setPersistence(auth, browserSessionPersistence);
    const lid = id.toLowerCase().replace(/[^a-z0-9._-]/g, '');
    const ix = await getDoc(doc(db, 'login_index', lid));
    if (!ix.exists() || ix.data().active === false) throw new Error('Invalid ID or password');
    await signInWithEmailAndPassword(auth, `${lid}.${ix.data().ver}@${STAFF_DOMAIN}`, pw);
  }
});
/* Owner password reset by e-mail (Firebase built-in — no server needed). Replaces the old "mobile + OTP + custom token" owner login,
   which can only work with a Cloud Function / Admin SDK backend. */
A.forgotPw = () => run(async () => {
  const email = val('lgId').trim().toLowerCase();
  if (!/^\S+@\S+\.\S+$/.test(email)) throw new Error('Type your owner e-mail in the box above first, then tap "Forgot password?"');
  try { await sendPasswordResetEmail(auth, email); } catch (e) { if (!String(e && e.code).includes('user-not-found')) throw e; }
  toast('If this e-mail is registered, a password-reset link has been sent. Check Inbox and Spam.', 'info');
});
/* Optional Admin 2-step verification (checked after the normal email + password login) */
async function need2fa() {
  try { const d = await getDoc(doc(db, 'admin_config', 'whatsapp')); S.waCfg = d.exists() ? d.data() : {}; } catch (e) { S.waCfg = {}; }
  const c = S.waCfg, uid = auth.currentUser?.uid; let done = ''; try { done = sessionStorage.getItem('adm2fa') || ''; } catch (e) { }
  return !!(c.adminTwoFA && c.adminPhone && relayUrl(c) && done !== uid);
}
function renderAdmin2fa(go) {
  S.after2fa = go;
  lockShell(`<div class="text-center mb-4"><div class="text-4xl">🔐</div><h1 class="text-xl font-bold mt-1">Admin Verification</h1><p class="text-sm text-slate-500 mt-1">An OTP will be sent on WhatsApp to the admin number ending <b>${esc(String(S.waCfg.adminPhone).slice(-4))}</b></p></div>
  <form onsubmit="event.preventDefault();A.adm2fa()" class="space-y-3"><div id="a2Box" class="hidden"><label class="${LBL}">6-digit OTP</label><input id="a2Otp" inputmode="numeric" maxlength="6" class="${IN}"></div><button id="a2Btn" class="${BP} w-full py-3">Send OTP</button></form>
  <button class="${BG} w-full mt-3" onclick="A.logout()">Logout</button>`);
}
A.adm2fa = () => run(async () => {
  const c = S.waCfg, url = relayUrl(c), phone = waPhone(c.adminPhone), box = $('#a2Box');
  if (box.classList.contains('hidden')) { await waRelay({ action: 'otp_send', phone, purpose: 'admin_2fa' }, url); box.classList.remove('hidden'); $('#a2Btn').textContent = 'Verify & Continue'; toast('OTP sent', 'info'); return; }
  await waRelay({ action: 'otp_verify', phone, otp: val('a2Otp').trim(), purpose: 'admin_2fa' }, url);
  try { sessionStorage.setItem('adm2fa', auth.currentUser.uid); } catch (e) { }
  S.after2fa();
});
A.logout = () => signOut(auth);

/* ===================== 7. DATA LISTENERS ===================== */
let warned = false;
function listen(name, key, q) {
  let first = true;
  dunsubs.push(onSnapshot(q || scol(name), snap => {
    if (key === 'cash') { S.cash = {}; snap.docs.forEach(d => S.cash[d.id] = d.data()); }
    else S[key] = snap.docs.map(d => ({ id: d.id, ...d.data() }));
    if (key === 'orders' && !first && !S.user.isDelivery) snap.docChanges().forEach(c => { if (c.type === 'added') toast('🛒 New online order ' + (c.doc.data().no || ''), 'info'); });
    first = false; S.loaded[key] = true; refresh();
  }, e => { console.warn(name, e.message); if (!warned) { warned = true; toast('Some data could not be loaded: ' + e.message, 'err'); } }));
}
function startApp() {
  if (S.user.isDelivery) { listen('online_orders', 'orders', query(scol('online_orders'), where('assignedDeliveryBoyId', '==', S.user.id))); listen('return_requests', 'retReqs', query(scol('return_requests'), where('pickupBoyId', '==', S.user.id))); }
  else {
    [['items', 'items'], ['customers', 'customers'], ['suppliers', 'suppliers'], ['sales', 'sales'], ['returns', 'returns'], ['purchases', 'purchases'], ['expenses', 'expenses'], ['online_orders', 'orders'], ['users', 'users'], ['dues_payments', 'duePays'], ['supplier_payments', 'supPays'], ['cash', 'cash'], ['return_requests', 'retReqs'], ['delivery_settlements', 'settles']].forEach(([n, k]) => listen(n, k));
    waStoreListen();
    dunsubs.push(onSnapshot(sdoc('meta', 'settings'), d => { S.settings = { ...DEF_SETTINGS, ...(d.data() || {}) }; cfgOverlay(d.data() || {}); try { localStorage.setItem('storeCache', JSON.stringify({ storeName: S.settings.storeName })); } catch (e) { } S.loaded.settings = true; applyBiz(); refresh(); }));
  }
  renderShell();
}
let rt;
function refresh() {
  clearTimeout(rt);
  rt = setTimeout(() => {
    if (!S.user || (S.lock && !S.isSuper)) return;
    autoFinalize();
    if (S.user.isDelivery) { if (!$('#modal')) renderDelivery(); return; }
    updateBadges();
    if ($('#modal')) return;
    const a = document.activeElement;
    if (a && a.closest && a.closest('#content') && /INPUT|TEXTAREA|SELECT/.test(a.tagName)) return;
    renderPage();
  }, 250);
}

/* ===================== 8. ADMIN SHELL ===================== */
const NAV = [
  { id: 'dashboard', label: '📊 Dashboard', p: 'canViewDashboard' },
  { id: 'pos', label: '🧾 POS Billing', p: 'canViewPOS', f: 'pos' },
  { id: 'sales', label: '🗂 Sales / Bills', p: ['canCreateBill', 'canViewReports'] },
  { id: 'inventory', label: '👕 Inventory', p: 'canViewInventory', f: 'inventory' },
  { id: 'barcode', label: '🏷 Barcode Print', p: ['canViewInventory', 'canCreateEditStock', 'canViewSuppliers'], f: 'barcode' },
  { id: 'orders', label: '🛒 Online Orders', p: 'canViewOrders', badge: true, f: 'online' },
  { id: 'delivery', label: '🛵 Delivery Boys', p: 'canViewDelivery', f: 'online' },
  { id: 'suppliers', label: '🏭 Suppliers (মহাজন)', p: 'canViewSuppliers' },
  { id: 'purchase', label: '📥 Purchase Entry (পারচেজ এন্ট্রি)', p: 'canViewSuppliers' },
  { id: 'due', label: '📒 Customer Due (বাকি খাতা)', p: 'canViewDue' },
  { id: 'expenses', label: '💸 Expenses & Cashbook', p: 'canViewExpenses' },
  { id: 'reports', label: '📈 Reports', p: 'canViewReports', f: 'reports' },
  { id: 'gst', label: '🧮 GST Reports', p: 'canViewReports', f: 'gst' },
  { id: 'retreq', label: '↩ Online Returns', p: 'canViewOrders', badge: false, f: 'returns' },
  { id: 'users', label: '👥 Staff Management', p: 'canViewUsers', f: 'staff' },
  { id: 'settings', label: '⚙️ Store Settings', owner: true },
  { id: 'paygw', label: '💳 Payment Gateway', owner: true, f: 'gateway' },
  { id: 'wastore', label: '💬 WhatsApp Integration', owner: true },
  { id: 'admin', label: '🛡 Admin / Subscriptions', super: true, grp: 'main' },
  { id: 'plans', label: '🏷 Subscription Plans', super: true, grp: 'main' },
  { id: 'payments', label: '💳 Payments & Invoices', super: true, grp: 'main' },
  { id: 'expiry', label: '⏳ Expiry & Renewals', super: true, grp: 'main' },
  { id: 'whatsapp', label: '💬 WhatsApp & OTP API', super: true, grp: 'system' },
  { id: 'adminset', label: '⚙ Admin Settings', super: true, grp: 'system' }
];
const navAllowed = () => !S.store ? NAV.filter(n => n.super && S.isSuper) : NAV.filter(n => n.super ? S.isSuper : n.owner ? isOwner() : (Array.isArray(n.p) ? n.p.some(can) : can(n.p)));
function renderShell() {
  const nav = navAllowed();
  if (!nav.find(n => n.id === S.page)) S.page = nav[0]?.id || 'none';
  $('#app').innerHTML = `<div class="min-h-screen flex flex-col">
    <header class="bg-gradient-to-r from-purple-900 via-indigo-800 to-indigo-600 border-b-2 border-amber-400 shadow-md sticky top-0 z-50 flex items-center gap-2 px-3 py-2 w-full"><span class="bg-amber-100 rounded-xl p-1 ring-2 ring-amber-300 shadow shrink-0 inline-flex"><img src="${APP_LOGO}" alt="RAK-Book" class="w-10 h-10 rounded-lg object-cover"></span><div class="leading-tight min-w-0"><span class="font-extrabold text-2xl tracking-tight text-white">RAK-Book</span> <span class="text-[11px] text-amber-300 font-bold">${APP_VERSION}</span><div class="text-[10px] text-indigo-200 -mt-0.5 font-medium">Business ERP</div></div><div id="topRow" class="ml-auto flex items-center gap-2 text-sm shrink-0">${topRowInner()}</div></header>
    <div class="flex flex-1 min-h-0">
    <aside id="side" class="hidden md:flex md:flex-col w-64 bg-slate-800 text-white p-3 fixed md:sticky top-[57px] h-[calc(100vh-57px)] z-40 overflow-y-auto shrink-0">
      <div class="px-1 py-2 flex items-start gap-1"><div class="side-info min-w-0 flex-1"><div class="text-[11px] text-slate-400">${esc(S.user.name)} • ${esc(S.user.role)}</div></div><button class="text-slate-300 hover:text-white px-2 py-1 rounded bg-slate-700" title="Shrink / expand menu" onclick="A.navMini()">⇔</button></div>
      <nav class="space-y-1 flex-1">${navHTML(nav)}</nav>
      <button class="nav-btn mt-2 border border-slate-600" title="Logout" onclick="A.logout()"><span class="nav-ic">🚪</span><span class="nav-txt">Logout</span></button>
    </aside>
    <div class="flex-1 min-w-0">
      <header class="md:hidden sticky top-[57px] z-30 bg-slate-800 text-white flex items-center justify-between px-3 py-2">
        <button onclick="A.menu()" class="text-2xl">☰</button><span id="bdgM" class="hidden bg-red-500 text-xs rounded-full px-2 py-0.5"></span>
      </header>
      <main id="content" class="p-3 md:p-6"></main>
    </div></div></div>${botNavHTML()}`;
  renderPage(); updateBadges();
}
function applySide() {                         // the POS opens full-width without the sidebar; "☰ Menu" slides it in on demand
  const s = $('#side'); if (!s) return; const pos = S.page === 'pos' || S.page === 'purchase'; const ct = $('#content'); if (ct) ct.style.padding = pos ? '8px' : '';
  s.style.display = pos ? 'none' : ''; s.style.position = pos ? 'fixed' : ''; s.style.zIndex = pos ? '60' : ''; s.style.left = pos ? '0' : ''; s.style.top = pos ? '0' : ''; s.style.flexDirection = '';
}
A.menu = () => { const s = $('#side'); if (!s) return; if (S.page === 'pos' || S.page === 'purchase') { const open = s.style.display === 'flex'; s.style.display = open ? 'none' : 'flex'; s.style.flexDirection = 'column'; return; } s.classList.toggle('hidden'); s.classList.toggle('flex'); };
A.go = p => { S.page = p; if (window.innerWidth < 768) { const s = $('#side'); s.classList.add('hidden'); s.classList.remove('flex'); } renderPage(); window.scrollTo(0, 0); };
function updateBadges() {
  const n = S.orders.filter(o => o.status === 'Pending').length;
  [['#bdg'], ['#bdgM']].forEach(([s]) => { const e = $(s); if (e) { e.textContent = n; e.classList.toggle('hidden', !n); } });
  document.querySelectorAll('.nav-btn[data-p]').forEach(b => b.classList.toggle('active', b.dataset.p === S.page));
}
const PAGES = {};
function renderPage() { renderPage0(); applySide(); }
function renderPage0() {
  if (!$('#content')) return;
  if (!navAllowed().find(n => n.id === S.page)) S.page = navAllowed()[0]?.id || 'none';
  if (!S.loaded.items && S.page !== 'settings' && S.page !== 'users') { /* still render with empty data */ }
  if (S.lock && !ADM_PAGES.has(S.page)) { $('#content').innerHTML = lockNotice(); return; }
  const fk = NAV.find(n => n.id === S.page)?.f;
  if (fk && !featOn(fk)) { $('#content').innerHTML = featLockHTML(fk); updateBadges(); return; }
  const r = (PAGES[S.page] || (() => ({ html: '<p class="p-6 text-slate-500">No access to any module. Ask the owner for permissions.</p>' })))();
  $('#content').innerHTML = r.html; { const t = $('#topRow'); if (t) t.innerHTML = topRowInner(); }
  if (r.after) r.after();
  updateBadges();
}
const title = (t, right = '') => `<div class="flex flex-wrap items-center justify-between gap-2 mb-4"><h2 class="text-xl md:text-2xl font-bold">${t}</h2><div class="flex flex-wrap gap-2">${right}</div></div>`;
const card = (inner, cls = '') => `<div class="bg-white rounded-xl shadow-sm border border-slate-200 p-4 ${cls}">${inner}</div>`;
const stat = (label, value, color = 'text-slate-800', sub = '') => `<div class="bg-white rounded-xl shadow-sm border border-slate-200 p-4"><div class="text-xs text-slate-500 font-semibold">${label}</div><div class="text-xl md:text-2xl font-bold ${color} mt-1">${value}</div>${sub ? `<div class="text-xs text-slate-400 mt-1">${sub}</div>` : ''}</div>`;
const linksCard = () => `${card(`<div class="font-semibold mb-2">🔗 Shareable Links</div><div class="grid md:grid-cols-2 gap-3 text-sm">
  <div><div class="text-xs text-slate-500">Customer Online Store (your unique link)</div><a class="break-all text-indigo-700 underline" href="${esc(storeLink())}" target="_blank" rel="noopener">${esc(storeLink())}</a><div class="flex gap-2 mt-2"><a class="${BP}" href="${esc(storeLink())}" target="_blank" rel="noopener">↗ Open Store</a><button class="${BG}" onclick="A.copy('shop')">Copy Link</button><a class="${BGR}" target="_blank" href="https://wa.me/?text=${encodeURIComponent('Shop online at ' + S.settings.storeName + ': ' + storeLink())}">WhatsApp Share</a></div></div>
  <div><div class="text-xs text-slate-500">Delivery Boy Portal</div><div class="break-all text-indigo-700">${esc(base())}?view=delivery</div><div class="flex gap-2 mt-2"><button class="${BG}" onclick="A.copy('delivery')">Copy Link</button><a class="${BGR}" target="_blank" href="https://wa.me/?text=${encodeURIComponent('Delivery portal login: ' + base() + '?view=delivery')}">WhatsApp Share</a></div></div></div>`, 'mb-4')}`;
A.copy = k => copyText(k === 'shop' ? storeLink() : base() + '?view=' + k);

/* ===================== 9. DASHBOARD ===================== */
/* colourful dashboard shortcut cards: one gradient per job, white text on dark-enough shades for high contrast */
const QC_BASE = 'shrink-0 w-[108px] md:w-auto flex flex-col items-center justify-center gap-1.5 rounded-2xl bg-gradient-to-br shadow-md py-2.5 px-1 text-center transition duration-150 hover:-translate-y-0.5 hover:shadow-xl hover:brightness-110 active:translate-y-0 active:scale-95 active:brightness-95 focus:outline-none focus-visible:ring-4 focus-visible:ring-indigo-300';
const QC_DEF = 'from-slate-500 to-slate-700';
const QC = {
  'POS Billing': 'from-blue-500 to-blue-700',
  'Purchase Entry': 'from-emerald-500 to-green-700',
  'Supplier Payment': 'from-orange-500 to-orange-700',
  'Customer Payment Receive': 'from-teal-500 to-sky-700',
  'Hand Over Parcel': 'from-purple-500 to-violet-700',
  'Settle Delivery Boy': 'from-pink-500 to-amber-600',
  'Barcode Print': 'from-slate-600 to-indigo-700',
  'Store Settings': 'from-slate-700 to-blue-950'
};
const quickBar = () => {
  const o = [['🧾', 'POS Billing', "A.go('pos')", can('canCreateBill') || can('canViewPOS')], ['📥', 'Purchase Entry', "A.go('purchase')", can('canViewSuppliers')], ['🏭', 'Supplier Payment', "A.qkPick('sup')", can('canViewSuppliers')], ['💰', 'Customer Payment Receive', "A.qkPick('cust')", can('canCollectDue')], ['📦', 'Hand Over Parcel', "A.qkPick('ho')", can('canManageOrders')], ['🛵', 'Settle Delivery Boy', "A.qkPick('st')", can('canManageOrders')], ['🏷', 'Barcode Print', 'A.bcOpen([])', can('canViewInventory') || can('canCreateEditStock')], ['⚙️', 'Store Settings', "A.go('settings')", isOwner()]].filter(x => x[3]);
  return `<div class="mb-4"><div class="flex md:grid md:grid-cols-4 xl:grid-cols-8 gap-2 overflow-x-auto pb-1" style="scroll-snap-type:x proximity">${o.map(([i, l, f]) => `<button class="${QC_BASE} ${QC[l] || QC_DEF}" onclick="${f}" title="${l}"><span class="w-10 h-10 rounded-full bg-white/25 ring-1 ring-white/40 flex items-center justify-center text-2xl leading-none shadow-inner">${i}</span><span class="text-[11px] font-bold leading-tight text-white [text-shadow:0_1px_2px_rgba(0,0,0,.45)]">${l}</span></button>`).join('')}</div></div>`;
};
A.qkPick = kind => {
  const T = { sup: ['🏭 Pay which supplier?', S.suppliers.map(x => [x.id, x.name]), 'Continue'], cust: ['💰 Receive payment from which customer?', S.customers.filter(c => num(c.due) > 0).map(c => [c.id, c.name + ' — due ' + money(c.due)]), 'Continue'], ho: ['📦 Hand over parcels to which delivery boy?', boys().map(b => [b.id, b.name]), 'Continue'], st: ['🛵 Settle with which delivery boy?', boys().map(b => [b.id, b.name]), 'Continue'] }[kind];
  if (!T[1].length) return toast(kind === 'cust' ? 'No customer has any due' : kind === 'sup' ? 'Add a supplier first' : 'Add a delivery boy first', 'info');
  const srch = kind === 'sup' || kind === 'cust';
  modal(T[0], `${srch ? qkPicker(kind) : `<select id="qk_s" class="${IN}">${T[1].map(([v, l]) => `<option value="${esc(v)}">${esc(l)}</option>`).join('')}</select>`}<div class="flex justify-end gap-2 mt-4"><button class="${BG}" onclick="A.closeModal()">Cancel</button><button id="qkGoBtn" class="${BP}" onclick="A.qkGo('${kind}')">${T[2]}</button></div>`);
  if (srch) setTimeout(() => { const i = $('#spx_qk'); if (i) i.focus(); }, 60);
};
A.qkGo = kind => { const id = val('qk_s'); if (!id) return toast('Search and click a name from the list first', 'info'); closeModal(); ({ sup: A.supPayForm, cust: A.collectForm, ho: A.hoOpen, st: A.stOpen })[kind](id); };
const netSales = d => sum(S.sales.filter(s => s.date === d), s => s.total) - sum(S.returns.filter(r => r.date === d), r => r.refund);
const dayProfit = d => sum(S.sales.filter(s => s.date === d), s => s.profit) + sum(S.returns.filter(r => r.date === d), r => r.profit);
PAGES.dashboard = () => {
  const t = today(), ts = S.sales.filter(s => s.date === t);
  const low = S.items.filter(i => stockOf(i) <= num(S.settings.lowStock));
  const exp = sum(S.expenses.filter(e => e.date === t), e => e.amount);
  const html = title('Dashboard') + quickBar() + `<div class="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-4">
    ${stat("Today's Sales", money(netSales(t)), 'text-indigo-700', ts.length + ' bills')}
    ${can('canViewProfit') ? stat("Today's Profit", money(dayProfit(t) - exp), 'text-emerald-600', 'after expenses ' + money(exp)) : ''}
    ${can('canViewExpenses') ? stat('💰 Cash in Hand', money(closingCash(t)), 'text-indigo-700', '<button class="underline" onclick="A.cashCalc()">হিসাব দেখুন</button>') : ''}
    ${stat('Cash Received', money(sum(ts, s => s.payments?.cash)))}
    ${stat('UPI / Card', money(sum(ts, s => num(s.payments?.upi) + num(s.payments?.card))))}
    ${stat('Pending Online Orders', S.orders.filter(o => o.status === 'Pending').length, 'text-amber-600')}
    ${stat('Active Deliveries', S.orders.filter(o => o.status === 'Out for Delivery').length, 'text-sky-600')}
    ${stat('Total Customer Due (বাকি)', money(sum(S.customers, c => c.due)), 'text-red-600')}
    ${stat('Low Stock Items', low.length, 'text-orange-600', '≤ ' + S.settings.lowStock + ' pcs')}</div>
    <div class="grid lg:grid-cols-3 gap-4"><div class="lg:col-span-2">${card('<div class="font-semibold mb-2">Last 7 Days Sales</div><div style="height:260px"><canvas id="c7"></canvas></div>')}</div>
    <div>${card(`<div class="font-semibold mb-2">⚠ Low Stock Alert</div><div class="space-y-1 max-h-64 overflow-y-auto text-sm">${low.length ? low.slice(0, 30).map(i => `<div class="flex justify-between border-b py-1"><span>${esc(i.name)}</span><b class="${stockOf(i) <= 0 ? 'text-red-600' : 'text-orange-600'}">${stockOf(i)}</b></div>`).join('') : '<div class="text-slate-400">All good 👍</div>'}</div>`)}</div></div>`;
  return {
    html, after: () => {
      if (!window.Chart || !$('#c7')) return;
      const days = [...Array(7)].map((_, i) => addDays(t, i - 6));
      if (S.chart) S.chart.destroy();
      S.chart = new Chart($('#c7'), { type: 'bar', data: { labels: days.map(d => d.slice(5)), datasets: [{ label: 'Net Sales ₹', data: days.map(netSales), backgroundColor: '#6366f1', borderRadius: 6 }] }, options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } } } });
    }
  };
};

/* ===================== 10. INVENTORY ===================== */
/* editor state for the Variant + Photo editors:  f = Add/Edit Garment form,  q = Quick Add Product (POS / Purchase) */
const VF = { f: { variants: [], photos: [], primary: 0, itemId: '' }, q: { variants: [], photos: [], primary: 0, itemId: '' } };
const SKUID = { f: 'f_sku', q: 'q_sku' };
const MAX_PHOTOS = 6, VTYPES = ['Size', 'Color', 'Weight / Pack', 'Custom'];
const BC_FIELDS = [['store', 'Store Name'], ['name', 'Product Name'], ['variant', 'Variant'], ['size', 'Size'], ['color', 'Color'], ['code', 'Barcode Number'], ['mrp', 'MRP'], ['price', 'Selling Price']];
const vPrefix = v => v.type === 'Size' ? '' : v.type === 'Custom' ? String(v.cname || 'Variant').trim() : v.type === 'Color' ? 'Color' : 'Pack';
const vBuildLabel = v => { const p = vPrefix(v), x = String(v.value || '').trim(); return p ? p + ': ' + x : x; };

const isActive = i => !!i && i.active !== false && i.status !== 'inactive';
const mirrored = it => !!it.showOnline && isActive(it) && it.showInSellerPanel !== false;      // only Active products are published to the customer store
const posVisible = i => (isActive(i) || !!S.settings.allowInactivePos) && i.showInPos !== false;
const posItems = () => S.items.filter(posVisible);
const peItems = () => S.items.filter(i => (PE.showInactive || isActive(i)) && (PE.showInactive || i.showInPurchasePanel !== false));
const stockOp = (b, it, size, delta) => {
  if (it.noStock) return;                                   // restaurant / service items: stock is not tracked
  b.update(sdoc('items', it.id), { [`sizeStock.${size}`]: increment(delta) });
  if (mirrored(it)) b.update(sdoc('store_items', it.id), { [`sizeStock.${size}`]: increment(delta) });
};
async function syncMirror(id, it) {
  if (mirrored(it)) await setDoc(sdoc('store_items', id), {
    name: it.name, alt: it.alt || '', unit: it.unit || '', category: it.category || '', brand: it.brand || '', color: it.color || '', desc: it.desc || '', mrp: num(it.mrp), price: num(it.price),
    photo: it.photo || '', photos: it.photos || [], wholesale: num(it.wholesale),
    variants: variantsOf(it).map(v => ({ id: v.id, type: v.type || '', value: v.value || '', label: v.label, mrp: num(v.mrp), price: num(v.price), barcode: v.barcode || '' })),   // cost is never published
    sizeStock: it.noStock ? { FREE: 9999 } : (it.sizeStock || {})
  });
  else await deleteDoc(sdoc('store_items', id)).catch(() => { });
}
const invList = () => { const q = S.inv.q.toLowerCase().trim(); return S.items.filter(i => (!S.inv.cat || i.category === S.inv.cat) && (S.inv.st === 'active' ? isActive(i) : S.inv.st === 'inactive' ? !isActive(i) : true) && (!q || itemPrefix(i, q))).sort((a, b) => a.name.localeCompare(b.name)); };
function priceSpan(i) {
  const ks = stockKeys(i), ps = (ks.length ? ks : ['M']).map(k => priceOf(i, k)), lo = Math.min(...ps), hi = Math.max(...ps);
  return lo === hi ? money(lo) : money(lo) + ' – ' + money(hi);
}
PAGES.inventory = () => {
  const cats = allCats(), cost = can('canViewCostPrice');
  const html = title(bizKey() === 'garment' ? 'Garment Inventory' : bizOf().inv.replace(/^\S+\s/, ''), `${can('canCreateEditStock') ? `<button class="${BP}" onclick="A.itemForm()">+ Add ${bizOf().item}</button>` : ''}<button class="${BG}" onclick="A.bcOpen([])">🏷 Barcode Print</button>${can('canCreateEditStock') ? `<button class="${BG}" onclick="A.catNew('')">+ Category</button>${ioButtons('items')}` : ''}${can('canViewSuppliers') ? `<button class="${BG}" onclick="A.go('purchase')">📥 Purchase Entry</button>` : ''}`) +
    card(`<div class="flex flex-wrap gap-2 mb-3"><input id="invQ" class="${IN} md:w-72" placeholder="Search name / barcode / brand / color / variant" value="${esc(S.inv.q)}" oninput="A.invQ(this.value)">
    <select class="${IN} md:w-48" onchange="A.invCat(this.value)"><option value="">All categories</option>${cats.map(c => `<option ${S.inv.cat === c ? 'selected' : ''}>${esc(c)}</option>`).join('')}</select></div>
    <div class="scroll-x"><table class="tbl"><thead><tr><th>Photo</th><th>Item</th><th>Stock by size / variant</th>${cost ? '<th>Cost</th>' : ''}<th>MRP</th><th>Price</th><th>GST</th><th>Online</th><th></th></tr></thead><tbody id="invBody">${invRows(invList(), cost)}</tbody></table></div>`);
  return { html };
};
function invRowsOld(list, cost) {
  if (!list.length) return `<tr><td colspan="9" class="text-center text-slate-400 py-8">No garments found</td></tr>`;
  return list.map(i => {
    const vs = variantsOf(i), np = (i.photos || []).length;
    return `<tr><td>${i.photo ? `<div class="relative w-12"><img src="${esc(i.photo)}" data-zoom="1" class="w-12 h-12 rounded-lg object-cover cursor-zoom-in">${np > 1 ? `<span class="absolute -bottom-1 -right-1 bg-indigo-600 text-white text-[10px] rounded-full px-1.5">${np}</span>` : ''}</div>` : '<div class="w-12 h-12 rounded-lg bg-slate-100 flex items-center justify-center">👕</div>'}</td>
    <td><div class="font-semibold">${esc(i.name)}</div><div class="text-xs text-slate-500">${esc(i.category)} ${i.brand ? '• ' + esc(i.brand) : ''} ${i.color ? '• ' + esc(i.color) : ''}<br>Barcode: <b>${esc(i.sku)}</b>${vs.length ? ' • ' + vs.length + ' variant(s)' : ''}</div></td>
    <td><div class="flex flex-wrap gap-1">${SIZES.filter(s => num(i.sizeStock?.[s]) || (s === 'M' && !vs.length)).map(s => `<span class="chip ${num(i.sizeStock?.[s]) <= 0 ? 'bg-red-50 text-red-600' : 'bg-slate-100'}">${s === 'FREE' ? 'FS' : s}: ${num(i.sizeStock?.[s])}</span>`).join('')}${vs.map(v => `<span class="chip ${num(i.sizeStock?.[v.id]) <= 0 ? 'bg-red-50 text-red-600' : 'bg-violet-50 text-violet-700'}" title="Barcode ${esc(v.barcode)}">${esc(v.label)}: ${num(i.sizeStock?.[v.id])}</span>`).join('')}</div><div class="text-xs mt-1 font-semibold ${stockOf(i) <= num(S.settings.lowStock) ? 'text-orange-600' : 'text-slate-500'}">Total ${stockOf(i)}</div></td>
    ${cost ? `<td>${money(i.cost)}${i.wholesale ? `<div class="text-xs text-slate-400">WS ${money(i.wholesale)}</div>` : ''}</td>` : ''}
    <td>${money(i.mrp)}</td><td class="font-semibold">${priceSpan(i)}</td><td>${num(i.gst)}%</td><td>${i.showOnline ? '✅' : '—'}</td>
    <td class="whitespace-nowrap"><button class="${BG}" title="Print barcode labels" onclick="A.labelForm('${i.id}')">🏷</button>
    ${can('canCreateEditStock') ? `<button class="${BG}" onclick="A.adjForm('${i.id}')">±</button> <button class="${BG}" onclick="A.itemForm('${i.id}')">✏️</button>` : ''}
    ${can('canDeleteRecords') ? `<button class="${BR}" onclick="A.itemDel('${i.id}')">🗑</button>` : ''}</td></tr>`;
  }).join('');
}
A.invQ = v => { S.inv.q = v; $('#invBody').innerHTML = invRows(invList(), can('canViewCostPrice')); const e = $('#invSum'); if (e) e.innerHTML = invSumHTML(); afterTbl('#invTbl', IVIEW.fixed); };
A.invSt = v => { S.inv.st = v; renderPage(); };
A.invCat = v => { S.inv.cat = v; renderPage(); };

/* ---------- multi-photo editor (upload / URL / base64, choose the ⭐ main photo) ---------- */
function photoThumbs(c) {
  const P = VF[c];
  return P.photos.length ? P.photos.map((p, i) => `<div class="relative w-24"><img src="${esc(p)}" class="w-24 h-24 object-cover rounded-lg border-2 ${i === P.primary ? 'border-indigo-600' : 'border-slate-200'}"><button type="button" class="absolute top-0 right-0 bg-red-600 text-white rounded-full w-5 h-5 text-xs leading-5" onclick="A.phRm('${c}',${i})">✕</button><button type="button" class="${i === P.primary ? 'bg-indigo-600 text-white' : 'bg-slate-100'} w-full text-xs rounded mt-1 py-0.5" onclick="A.phMain('${c}',${i})">${i === P.primary ? '⭐ Main' : 'Set main'}</button></div>`).join('') : '<div class="text-xs text-slate-400">No photos yet</div>';
}
function photoEditorHTML(c) {
  return `<div class="col-span-2"><label class="${LBL}">Product Photos — upload several angles (auto-compressed, max ${MAX_PHOTOS}) or add by image URL / base64 · choose the ⭐ main photo</label>
    <div class="flex flex-wrap gap-2 items-center mb-2"><input type="file" accept="image/*" multiple class="text-sm" onchange="A.phFiles('${c}',this)"><div class="flex gap-1 flex-1 min-w-[220px]"><input id="ph_url_${c}" class="${IN}" placeholder="https://... or data:image/... (base64)"><button type="button" class="${BG}" onclick="A.phUrl('${c}')">Add</button></div></div>
    <div id="ph_${c}" class="flex flex-wrap gap-2">${photoThumbs(c)}</div></div>`;
}
const phRefresh = c => { const e = $('#ph_' + c); if (e) e.innerHTML = photoThumbs(c); };
A.phFiles = async (c, inp) => {
  const fs = [...inp.files]; if (!fs.length) return;
  await run(async () => {
    for (const f of fs) { if (VF[c].photos.length >= MAX_PHOTOS) { toast('Maximum ' + MAX_PHOTOS + ' photos per product', 'err'); break; } VF[c].photos.push(await compressImage(f, 600, 45000)); }
    inp.value = ''; phRefresh(c);
  });
};
A.phUrl = c => {
  const u = val('ph_url_' + c).trim(); if (!u) return;
  if (!/^https?:\/\//i.test(u) && !u.startsWith('data:image/')) return toast('Enter a valid image URL (https://...) or a base64 data:image string', 'err');
  if (VF[c].photos.length >= MAX_PHOTOS) return toast('Maximum ' + MAX_PHOTOS + ' photos per product', 'err');
  VF[c].photos.push(u); $('#ph_url_' + c).value = ''; phRefresh(c);
};
A.phRm = (c, i) => { const P = VF[c]; P.photos.splice(i, 1); if (i === P.primary) P.primary = 0; else if (i < P.primary) P.primary--; phRefresh(c); };
A.phMain = (c, i) => { VF[c].primary = i; phRefresh(c); };

/* ---------- variant editor (Size / Color / Weight-Pack / Custom, separate stock + MRP + price + 4-digit barcode) ---------- */
function variantRows(c) {
  const V = VF[c].variants, cost = can('canViewCostPrice'), inp = 'border border-slate-300 rounded-lg px-2 py-1.5 text-sm w-full', cap = t => `<div class="text-[10px] text-slate-500">${t}</div>`;
  if (!V.length) return '<div class="text-xs text-slate-400">No variants added. Use the size grid, or add variants such as Color / Pack / Custom.</div>';
  return V.map((v, i) => `<div class="bg-white border rounded-lg p-2"><div class="grid grid-cols-2 md:grid-cols-4 gap-2 items-end">
    <div>${cap('Type')}<select class="${inp}" onchange="A.vfSet('${c}',${i},'type',this.value,1)">${VTYPES.map(t => `<option ${v.type === t ? 'selected' : ''}>${t}</option>`).join('')}</select></div>
    ${v.type === 'Custom' ? `<div>${cap('Variant name *')}<input class="${inp}" value="${esc(v.cname)}" placeholder="e.g. Fabric" oninput="A.vfSet('${c}',${i},'cname',this.value)"></div>` : ''}
    <div>${cap('Value *')}<input class="${inp}" value="${esc(v.value)}" placeholder="${v.type === 'Color' ? 'Red' : v.type === 'Weight / Pack' ? '500g / Pack of 3' : v.type === 'Size' ? '42 / 3XL' : 'value'}" oninput="A.vfSet('${c}',${i},'value',this.value)"></div>
    <div>${cap('MRP ₹')}<input type="number" min="0" class="${inp}" value="${v.mrp === 0 || v.mrp === '0' ? '' : esc(v.mrp)}" id="vf_${c}_${i}_mrp" oninput="A.vfPx('${c}',${i},'mrp',this.value)"></div>
    <div>${cap('Discount %')}<input type="number" min="0" max="100" step="any" class="${inp}" id="vf_${c}_${i}_disc" value="${v.disc ?? discOf(v.mrp, v.price)}" oninput="A.vfPx('${c}',${i},'disc',this.value)"></div>
    <div>${cap('Selling Price ₹')}<input type="number" min="0" class="${inp}" value="${v.price === 0 || v.price === '0' ? '' : esc(v.price)}" id="vf_${c}_${i}_price" oninput="A.vfPx('${c}',${i},'price',this.value)"></div>
    ${cost ? `<div>${cap('Cost ₹')}<input type="number" min="0" class="${inp}" value="${v.cost === 0 || v.cost === '0' ? '' : esc(v.cost)}" oninput="A.vfSet('${c}',${i},'cost',this.value)"></div>` : ''}
    <div>${cap('Stock')}<input type="number" min="0" class="${inp}" value="${num(v.stock)}" oninput="A.vfSet('${c}',${i},'stock',this.value)"></div>
    <div>${cap('Barcode (your own or Auto)')}<div class="flex gap-1"><input class="${inp}" maxlength="40" value="${esc(v.barcode)}" oninput="A.vfSet('${c}',${i},'barcode',this.value)"><button type="button" class="${BG} !px-2" onclick="A.vfBc('${c}',${i})">Auto</button></div></div>
    <div class="flex items-end"><button type="button" class="${BR}" onclick="A.vfRm('${c}',${i})">✕ Remove</button></div></div></div>`).join('');
}
function variantEditorHTML(c) {
  return `<div class="col-span-2 border rounded-xl p-3 bg-slate-50"><div class="flex flex-wrap items-center justify-between gap-2 mb-2"><div class="font-semibold text-sm">🧩 Product Variants <span class="text-xs font-normal text-slate-500">— Size / Color / Weight-Pack / Custom, each with its own stock, MRP &amp; price (optional)</span></div><button type="button" class="${BG}" onclick="A.vfAdd('${c}')">+ Add Variant</button></div><div id="vf_${c}" class="space-y-2">${variantRows(c)}</div></div>`;
}
const vfRefresh = c => { const e = $('#vf_' + c); if (e) e.innerHTML = variantRows(c); };
const vfUsed = (c, skipIdx = -1) => usedCodes(VF[c].itemId, [...VF[c].variants.filter((_, n) => n !== skipIdx).map(v => v.barcode), val(SKUID[c])]);
A.vfAdd = c => { try { VF[c].variants.push({ id: 'v' + rndStr(5), type: 'Size', cname: '', value: '', mrp: '', price: '', cost: '', stock: 0, barcode: genBarcode(vfUsed(c)) }); vfRefresh(c); } catch (e) { toast(e.message, 'err'); } };
A.vfRm = (c, i) => { VF[c].variants.splice(i, 1); vfRefresh(c); };
A.vfSet = (c, i, k, v, re) => { VF[c].variants[i][k] = v; if (re) vfRefresh(c); };
A.vfBc = (c, i) => { try { VF[c].variants[i].barcode = genBarcode(vfUsed(c, i)); vfRefresh(c); } catch (e) { toast(e.message, 'err'); } };
A.autoBc = (fid, c) => { try { $('#' + fid).value = genBarcode(usedCodes(VF[c].itemId, VF[c].variants.map(v => v.barcode))); } catch (e) { toast(e.message, 'err'); } };

function collectVariants(c, old, used) {
  const out = [], stock = {};
  VF[c].variants.forEach((v, n) => {
    const value = String(v.value || '').trim(); if (!value) throw new Error('Variant #' + (n + 1) + ': enter a value');
    if (v.type === 'Custom' && !String(v.cname || '').trim()) throw new Error('Variant #' + (n + 1) + ': enter the custom variant name');
    const oldV = old ? vOf(old, v.id) : null, bc = checkBarcode(String(v.barcode || '').trim() || genBarcode(used), oldV?.barcode, used, 'Variant #' + (n + 1) + ' barcode');
    const o = { id: v.id, type: v.type, cname: v.type === 'Custom' ? String(v.cname).trim() : '', value, label: '', mrp: num(v.mrp), price: num(v.price), barcode: bc };
    o.label = vBuildLabel(o);
    o.cost = can('canViewCostPrice') ? num(v.cost) : (oldV ? num(oldV.cost) : 0);   // staff who cannot see cost keep the stored cost
    out.push(o); stock[v.id] = Math.max(0, Math.floor(num(v.stock)));
  });
  const labels = out.map(x => x.label.toLowerCase()); if (new Set(labels).size !== labels.length) throw new Error('Two variants have the same name / value');
  return { variants: out, stock };
}

/* ---------- Add / Edit Garment ---------- */
function itemFieldsHTML(id, i0) {
  const i = id ? S.items.find(x => x.id === id) : i0;
  const photos = (i.photos && i.photos.length) ? [...i.photos] : (i.photo ? [i.photo] : []);
  VF.f = { itemId: id || '', variants: variantsOf(i).map(v => ({ ...v, stock: num(i.sizeStock?.[v.id]) })), photos, primary: Math.max(0, photos.indexOf(i.photo)) };
  const cost = can('canViewCostPrice');
  return `<div class="grid grid-cols-2 gap-3">
    <div class="col-span-2"><label class="${LBL}">Item Name *</label><input id="f_name" class="${IN}" value="${esc(i.name)}"></div>
    <div class="col-span-2"><label class="${LBL}">🔎 Alternate names / search words (comma separated) — customers may search by these in the online store</label><input id="f_alt" class="${IN}" placeholder="e.g. kurti, kurta, ladies top" value="${esc(i.alt)}"></div>
    <div><label class="${LBL}">Category</label>${catField('f_cat', i.category || '')}</div>
    <div><label class="${LBL}">Brand</label><input id="f_brand" class="${IN}" value="${esc(i.brand)}"></div>
    <div><label class="${LBL}">Color</label><input id="f_color" class="${IN}" value="${esc(i.color)}"></div>
    <div><label class="${LBL}">Barcode * <span class="font-normal text-slate-400">(type / scan the product's own barcode, or press Auto)</span></label><div class="flex gap-1"><input id="f_sku" class="${IN}" value="${esc(i.sku)}" autocomplete="off" onkeydown="if(event.key==='Enter'){event.preventDefault();this.blur()}" onchange="A.skuCheck(this,'${id || ''}')"><button type="button" class="${BG}" title="Scan with camera" onclick="A.camFill('f_sku')">📷</button><button type="button" class="${BG}" onclick="A.autoBc('f_sku','f')">Auto</button></div></div>
    ${cost ? `<div><label class="${LBL}">Cost Price ₹</label><input id="f_cost" type="number" class="${IN}" value="${num(i.cost)}"></div><div><label class="${LBL}">Wholesale Price ₹</label><input id="f_ws" type="number" class="${IN}" value="${num(i.wholesale)}"></div>` : ''}
    <div><label class="${LBL}">MRP ₹</label><input id="f_mrp" type="number" min="0" class="${IN}" value="${num(i.mrp) || ''}" oninput="A.px('f','mrp')"></div>
    <div><label class="${LBL}">Discount %</label><input id="f_disc" type="number" min="0" max="100" step="any" class="${IN}" value="${discOf(i.mrp, i.price)}" oninput="A.px('f','disc')"></div>
    <div><label class="${LBL}">Selling Price ₹ * <span class="font-normal text-slate-400">(default for sizes &amp; variants without own price)</span></label><input id="f_price" type="number" min="0" class="${IN}" value="${num(i.price) || ''}" data-manual="${num(i.mrp) && num(i.price) > num(i.mrp) ? 1 : ''}" oninput="A.px('f','price')"></div>
    <div><label class="${LBL}">GST % (included in price)</label><select id="f_gst" class="${IN}">${GST_RATES.map(g => `<option ${num(i.gst) === g ? 'selected' : ''}>${g}</option>`).join('')}</select></div>
    <div><label class="${LBL}">HSN / SAC code</label><input id="f_hsn" class="${IN}" inputmode="numeric" maxlength="8" placeholder="e.g. 6109" value="${esc(i.hsn)}"></div>
    <div><label class="${LBL}">Unit</label><select id="f_unit" class="${IN}">${UNITS.map(u => `<option ${(i.unit || bizOf().unit) === u ? 'selected' : ''}>${u}</option>`).join('')}</select></div>
    <div class="flex items-end"><label class="flex items-center gap-2 text-sm font-semibold"><input id="f_nostock" type="checkbox" ${i.noStock ? 'checked' : ''}> Don't track stock (food / service)</label></div>
    <div class="flex items-end"><label class="flex items-center gap-2 text-sm font-semibold"><input id="f_online" type="checkbox" ${i.showOnline ? 'checked' : ''}> Show in Online Store</label></div>
    <div class="col-span-2 rounded-xl border-2 border-emerald-200 bg-emerald-50 p-3"><label class="flex items-center gap-2 text-sm font-bold"><input id="f_active" type="checkbox" ${i.active !== false && i.status !== 'inactive' ? 'checked' : ''}> ✅ Active product <span class="font-normal text-xs text-slate-500">(Inactive = hidden from the online store, Purchase search and POS; always visible in Inventory)</span></label><div class="flex flex-wrap gap-4 mt-2 text-xs font-semibold"><label class="flex items-center gap-1"><input id="f_vs" type="checkbox" ${i.showInSellerPanel !== false ? 'checked' : ''}> Online store</label><label class="flex items-center gap-1"><input id="f_vp" type="checkbox" ${i.showInPurchasePanel !== false ? 'checked' : ''}> Purchase panel</label><label class="flex items-center gap-1"><input id="f_vpos" type="checkbox" ${i.showInPos !== false ? 'checked' : ''}> POS billing</label></div></div>
    <div class="col-span-2"><label class="${LBL}">${bizOf().sizeLbl}</label><div class="grid grid-cols-4 gap-2">${bizSizes().map(s => `<div><div class="text-xs text-center text-slate-500">${sizeLabel(s)}</div><input id="f_s_${s}" type="number" min="0" class="${IN} text-center" value="${num(i.sizeStock?.[s])}"></div>`).join('')}</div></div>
    ${variantEditorHTML('f')}
    <div class="col-span-2"><label class="${LBL}">Product description (shown in the online store)</label><textarea id="f_desc" rows="2" class="${IN}">${esc(i.desc)}</textarea></div>
    ${photoEditorHTML('f')}
  </div>`;
}
A.itemForm = id => {
  let i0 = null; if (!id) { i0 = { sizeStock: {}, gst: bizOf().gst, noStock: !!bizOf().noStock, unit: bizOf().unit, showOnline: true, sku: '' }; try { i0.sku = genBarcode(usedCodes('')); } catch (e) { return toast(e.message, 'err'); } }
  modal((id ? 'Edit ' : 'Add ') + bizOf().item, itemFieldsHTML(id, i0) + `<div class="flex justify-end gap-2 mt-4"><button class="${BG}" onclick="A.closeModal()">Cancel</button><button class="${BP}" onclick="A.itemSave('${id || ''}')">Save</button></div>`, true);
};
async function itemSaveCore(id) {
  if (!can('canCreateEditStock')) throw new Error('No permission');
  const name = val('f_name').trim(); if (!name) throw new Error('Item name required');
  const old = id ? S.items.find(x => x.id === id) : null, used = usedCodes(id || '');
  const sizeStock = {}; SIZES.forEach(s => sizeStock[s] = bizSizes().includes(s) ? Math.max(0, Math.floor(num(val('f_s_' + s)))) : Math.max(0, num(old?.sizeStock?.[s])));
  const sku = checkBarcode(val('f_sku').trim() || genBarcode(used), old?.sku, used);
  const { variants, stock } = collectVariants('f', old, used); Object.assign(sizeStock, stock);
  if (sku !== old?.sku && await skuTaken(sku, id || '')) throw new Error('Barcode ' + sku + ' is already used by another product in this store');
  const P = VF.f, photos = P.photos.slice(0, MAX_PHOTOS), photo = photos[P.primary] || photos[0] || '';
  const d = { name, category: val('f_cat').trim(), brand: val('f_brand').trim(), color: val('f_color').trim(), sku, mrp: num(val('f_mrp')), price: num(val('f_price')), gst: num(val('f_gst')), hsn: val('f_hsn').trim(), alt: val('f_alt').trim(), unit: val('f_unit') || bizOf().unit, noStock: chk('f_nostock'), showOnline: chk('f_online'), active: chk('f_active'), status: chk('f_active') ? 'active' : 'inactive', showInSellerPanel: chk('f_vs'), showInPurchasePanel: chk('f_vp'), showInPos: chk('f_vpos'), desc: val('f_desc').trim(), photo, photos, variants, sizeStock, updatedAt: Date.now() };
  if (d.price <= 0) throw new Error('Selling price required');
  if (!id && overLimit('maxProducts', S.items.length)) throw new Error(limitMsg('products'));
  if (!d.mrp) d.mrp = d.price;
  if (can('canViewCostPrice')) { d.cost = num(val('f_cost')); d.wholesale = num(val('f_ws')); }
  let rid = id;
  if (id) await updateDoc(sdoc('items', id), d);                     // updateDoc replaces the whole sizeStock / variants fields, so removed variants disappear
  else { if (d.cost === undefined) { d.cost = 0; d.wholesale = 0; } d.createdAt = Date.now(); rid = (await addDoc(scol('items'), d)).id; }
  await syncMirror(rid, { ...(old || {}), ...d });
  return rid;
}
A.itemSave = id => run(async () => { await itemSaveCore(id); closeModal(); toast('Saved'); });
A.itemDel = id => { if (!confirm('Delete this item permanently?')) return; run(async () => { await deleteDoc(sdoc('items', id)); await deleteDoc(sdoc('store_items', id)).catch(() => { }); toast('Deleted'); }); };

/* ---------- Quick Add Product (from POS panel or Purchase Entry) ---------- */
A.quickAdd = ctx => {
  if (!can('canCreateEditStock')) return toast('You do not have permission to add products', 'err');
  let sku; try { sku = genBarcode(usedCodes('')); } catch (e) { return toast(e.message, 'err'); }
  VF.q = { itemId: '', variants: [], photos: [], primary: 0 };
  const cost = can('canViewCostPrice'), pur = ctx === 'pur';
  modal('+ Quick Add Product', `<form onsubmit="event.preventDefault();A.qaSave('${ctx}')"><div class="grid grid-cols-2 gap-3">
    <div class="col-span-2"><label class="${LBL}">Product Name *</label><input id="q_name" class="${IN}" autocomplete="off"></div>
    <div class="col-span-2"><label class="${LBL}">🔎 Alternate names (comma separated)</label><input id="q_alt" class="${IN}" placeholder="other names customers may search"></div>
    <div><label class="${LBL}">HSN / SAC code</label><input id="q_hsn" class="${IN}" inputmode="numeric" maxlength="8"></div>
    <div><label class="${LBL}">GST % (included)</label><select id="q_gst" class="${IN}">${GST_RATES.map(g => `<option ${bizOf().gst === g ? 'selected' : ''}>${g}</option>`).join('')}</select></div>
    <div class="col-span-2"><label class="${LBL}">Description (optional)</label><textarea id="q_desc" rows="2" class="${IN}"></textarea></div>
    <div><label class="${LBL}">Category</label>${catField('q_cat', '')}</div>
    <div><label class="${LBL}">Barcode * <span class="font-normal text-slate-400">(own barcode or Auto)</span></label><div class="flex gap-1"><input id="q_sku" class="${IN}" value="${sku}" autocomplete="off" onkeydown="if(event.key==='Enter'){event.preventDefault();this.blur()}" onchange="A.skuCheck(this,'')"><button type="button" class="${BG}" title="Scan with camera" onclick="A.camFill('q_sku')">📷</button><button type="button" class="${BG}" onclick="A.autoBc('q_sku','q')">Auto</button></div></div>
    <div><label class="${LBL}">MRP ₹</label><input id="q_mrp" type="number" min="0" class="${IN}" oninput="A.px('q','mrp')"></div>
    <div><label class="${LBL}">Discount %</label><input id="q_disc" type="number" min="0" max="100" step="any" class="${IN}" oninput="A.px('q','disc')"></div>
    <div><label class="${LBL}">Selling Price ₹ *</label><input id="q_price" type="number" min="0" class="${IN}" oninput="A.px('q','price')"></div>
    ${cost ? `<div><label class="${LBL}">Cost Price ₹</label><input id="q_cost" type="number" min="0" class="${IN}"></div>` : ''}
    <div><label class="${LBL}">${pur ? 'Opening stock (optional — the purchase adds stock)' : 'Stock quantity'}</label><input id="q_stock" type="number" min="0" class="${IN}" value="${pur ? 0 : 1}"></div>
    <div><label class="${LBL}">${bizOf().sizeLbl.replace('Stock by ', 'Stock ')}</label><select id="q_ssize" class="${IN}">${bizSizes().map(s => `<option value="${s}" ${s === 'FREE' ? 'selected' : ''}>${sizeLabel(s)}</option>`).join('')}</select></div>
    ${photoEditorHTML('q')}
    <details class="col-span-2"><summary class="cursor-pointer text-sm font-semibold text-indigo-700">+ Variants (optional)</summary><div class="mt-2 grid grid-cols-2 gap-3">${variantEditorHTML('q')}</div></details>
    ${pur ? '' : `<label class="col-span-2 flex items-center gap-2 text-sm font-semibold"><input id="q_cart" type="checkbox" checked> Add to cart after saving</label>`}
  </div><div class="flex justify-end gap-2 mt-4"><button type="button" class="${BG}" onclick="A.closeModal()">Cancel</button><button class="${BP}">Save Product</button></div></form>`, true);
  setTimeout(() => { const e = $('#q_name'); if (e) e.focus(); }, 60);
};
A.qaSave = ctx => run(async () => {
  if (!can('canCreateEditStock')) throw new Error('No permission');
  const name = val('q_name').trim(), price = num(val('q_price')); if (!name) throw new Error('Product name required'); if (price <= 0) throw new Error('Selling price required');
  if (overLimit('maxProducts', S.items.length)) throw new Error(limitMsg('products'));
  const used = usedCodes(''), sku = checkBarcode(val('q_sku').trim() || genBarcode(used), '', used);
  const { variants, stock } = collectVariants('q', null, used);
  if (await skuTaken(sku, '')) throw new Error('Barcode ' + sku + ' is already used by another product in this store');
  const sizeStock = {}; SIZES.forEach(s => sizeStock[s] = 0); sizeStock[val('q_ssize') || 'FREE'] = Math.max(0, Math.floor(num(val('q_stock')))); Object.assign(sizeStock, stock);
  const P = VF.q, photos = P.photos.slice(0, MAX_PHOTOS), photo = photos[P.primary] || photos[0] || '', toCart = chk('q_cart');
  const d = { name, category: val('q_cat').trim(), brand: '', color: '', desc: val('q_desc').trim(), alt: val('q_alt').trim(), hsn: val('q_hsn').trim(), unit: bizOf().unit, noStock: !!bizOf().noStock, sku, mrp: num(val('q_mrp')) || price, price, gst: num(val('q_gst')), showOnline: false, photo, photos, variants, sizeStock, cost: can('canViewCostPrice') ? num(val('q_cost')) : 0, wholesale: 0, createdAt: Date.now(), updatedAt: Date.now() };
  const ref = await addDoc(scol('items'), d), it = { id: ref.id, ...d };
  if (!S.items.find(x => x.id === it.id)) S.items.push(it);           // usable immediately; the live listener refreshes it right after
  closeModal(); toast('Product added to inventory');
  if (ctx === 'pos' && toCart) {
    const ks = stockKeys(it);
    if (!ks.length) toast('Added to inventory, but stock is 0 — add stock before selling', 'info');
    else if (ks.length === 1) A.posAdd(it.id, ks[0]);
    else modal('Select size / variant — ' + esc(it.name), `<div class="flex flex-wrap gap-2">${ks.map(k => `<button class="${BP}" onclick="A.posAdd('${it.id}','${k}');A.closeModal()">${esc(vLabel(it, k))} (${it.sizeStock[k]})</button>`).join('')}</div>`);
  } else if (ctx === 'pur') peAddItem(it.id);
});

/* ---------- Stock adjustment ---------- */
A.adjForm = id => {
  const i = S.items.find(x => x.id === id);
  modal('Stock Adjustment — ' + esc(i.name), `<p class="text-xs text-slate-500 mb-2">Enter + or − quantity (e.g. 5 or -2) for each size / variant.</p><div class="grid grid-cols-4 gap-2">${keysOf(i).map(k => `<div><div class="text-xs text-center">${esc(vLabel(i, k))} <b>(${num(i.sizeStock?.[k])})</b></div><input id="adj_${k}" type="number" class="${IN} text-center" value="0"></div>`).join('')}</div>
  <label class="${LBL} mt-3">Reason</label><input id="adj_r" class="${IN}" placeholder="Damaged, recount, gift...">
  <div class="flex justify-end gap-2 mt-4"><button class="${BG}" onclick="A.closeModal()">Cancel</button><button class="${BP}" onclick="A.adjSave('${id}')">Apply</button></div>`);
};
A.adjSave = id => run(async () => {
  const i = S.items.find(x => x.id === id), b = writeBatch(db), ch = {};
  keysOf(i).forEach(s => { const d = Math.floor(num(val('adj_' + s))); if (d) { if (num(i.sizeStock?.[s]) + d < 0) throw new Error(`${vLabel(i, s)} stock cannot go below 0`); stockOp(b, i, s, d); ch[s] = d; } });
  if (!Object.keys(ch).length) throw new Error('Nothing to adjust');
  b.set(doc(scol('stock_log')), { itemId: id, name: i.name, changes: ch, reason: val('adj_r'), by: S.user.name, ts: Date.now(), date: today() });
  await b.commit(); closeModal(); toast('Stock updated');
});

/* ---------- printing helper ---------- */
let pageStyle;
const pageRule = f => { const p = normPaper(f); return p === '58' || p === '80' ? '@page{size:' + p + 'mm auto;margin:0}@media print{html,body{width:' + p + 'mm!important;max-width:' + p + 'mm!important;min-width:0!important;background:#fff!important;color:#000!important;-webkit-print-color-adjust:exact;print-color-adjust:exact;margin:0!important;padding:0!important;overflow:visible!important}}' : p === 'a5' ? '@page{size:A5;margin:8mm}' : '@page{size:A4;margin:10mm}'; };
function printHTML(html, fmt, noPrint, pageCss) {
  const pa = $('#printArea'); pa.innerHTML = ''; pa.innerHTML = html;               // reset first: nothing of a previous receipt can remain
  if (!pageStyle) { pageStyle = document.createElement('style'); document.head.appendChild(pageStyle); }
  pageStyle.textContent = pageCss || pageRule(fmt);
  if (!noPrint) {                                                   // print only after every image (QR / barcode / logo) has really loaded
    waitPrintReady(document, window).then(() => window.print());          // QR <img>/<canvas>/<svg>, barcodes, logo and fonts are ready
  }
}

/* =====================================================================
   BARCODE PRINT  —  Die-Cut roll / A4 sticker sheet, sticker sizes, live template preview
   ===================================================================== */
const BC_SIZES = {
  '15x25': { w: 15, h: 25, ups: 4, label: '15mm x 25mm (4-Up die-cut)' },
  '25x15': { w: 25, h: 15, ups: 4, label: '25mm x 15mm (4-Up die-cut, wide)' },
  '50x25': { w: 50, h: 25, ups: 2, label: '50mm x 25mm (2-Up / 1-Up)' },
  '38x25': { w: 38, h: 25, ups: 2, label: '38mm x 25mm (2-Up / 3-Up)' },
  '50x38': { w: 50, h: 38, ups: 1, label: '50mm x 38mm' },
  '65x40': { w: 65, h: 40, ups: 1, label: '65mm x 40mm' },
  '100x50': { w: 100, h: 50, ups: 1, label: '100mm x 50mm' },
  custom: { w: 0, h: 0, ups: 1, label: 'Custom Size (Width mm x Height mm)' }
};
function bcState() {
  if (!S.bc) { const d = PS; S.bc = { lines: [], q: '', mode: d.bcMode, size: d.bcSize, cw: d.bcCw, ch: d.bcCh, cols: d.bcCols, gapH: d.bcGapH, gapV: d.bcGapV, mT: d.bcMT, mL: d.bcML, a4cols: d.bcA4Cols, skip: 0, fields: { ...d.bcFields, ...d.sizeFields?.[d.bcSize] } }; }
  bcSync(); return S.bc;
}
/* every sticker size keeps its own tick-marks + element positions, per shop:  rak_bc_<storeId>_<size>  (all custom sizes share the "custom" profile) */
function bcSync() {
  const B = S.bc; if (!B) return;
  const sd = B.size === 'custom' ? { w: num(B.cw), h: num(B.ch) } : (BC_SIZES[B.size] || BC_SIZES['50x25']), k = `rak_bc_${SID || 'x'}_${B.size === 'custom' ? 'custom' : B.size}`;
  if (B._pk === k && B._prof) { B.fields = B._prof.fields; return; }
  B._pk = k; let pr = LS.get(k, null);
  if (!pr || !pr.fields) { const big = sd.w * sd.h >= 1200; pr = { fields: { store: big, name: true, variant: true, code: true, mrp: true, price: big, ...(PS.sizeFields?.[B.size] || {}) }, tune: JSON.parse(JSON.stringify((PS.bcTune || {})[B.size] || {})) }; }
  pr.fields = { size: false, color: true, ...pr.fields }; pr.tune = pr.tune || {}; B._prof = pr; B.fields = pr.fields;
}
const bcProfSave = () => { const B = S.bc; if (B && B._pk && B._prof) LS.set(B._pk, B._prof); };
function bcApplyDefaults() { if (!S.bc) return; const d = PS; Object.assign(S.bc, { mode: d.bcMode, size: d.bcSize }); bcSync(); }
const bcDims = () => { const B = bcState(); if (B.size === 'custom') return { w: Math.max(10, num(B.cw)), h: Math.max(8, num(B.ch)) }; const s = BC_SIZES[B.size] || BC_SIZES['50x25']; return { w: s.w, h: s.h }; };
function bcGeo() {
  const B = bcState(), { w, h } = bcDims(), gh = num(B.gapH), gv = num(B.gapV);
  if (B.mode === 'a4') {
    const cols = Math.max(1, Math.floor(num(B.a4cols)) || 1), mt = num(B.mT), ml = num(B.mL), rows = Math.max(1, Math.floor((297 - 2 * mt + gv) / (h + gv)));
    return { a4: true, w, h, gh, gv, cols, mt, ml, rows, per: cols * rows, fitW: cols * w + (cols - 1) * gh + 2 * ml, pageCss: '@page{size:A4;margin:0}' };
  }
  const cols = Math.max(1, Math.floor(num(B.cols)) || 1), fitW = cols * w + (cols - 1) * gh;
  return { a4: false, w, h, gh, gv, cols, rows: 1, per: cols, fitW, pageCss: `@page{size:${fitW}mm ${h}mm;margin:0}` };
}
function bcData(r) {
  const it = S.items.find(i => i.id === r.itemId); if (!it) return null;
  const v = r.vkey ? vOf(it, r.vkey) : null; if (r.vkey && !v) return null;
  return { it, code: String((v && v.barcode) || it.sku || ''), name: it.name, color: it.color || '', size: v ? (/size/i.test(v.type || '') ? v.value : '') : (r.size ? sizeLabel(r.size) : ''), variant: v ? v.label : (r.size ? sizeLabel(r.size) : ''), mrp: v ? mrpOf(it, v.id) : (num(it.mrp) || num(it.price)), price: v ? priceOf(it, v.id) : num(it.price) };
}
const bcDemo = () => ({ code: '1234', name: 'Sample Product', color: 'Blue', size: 'M', variant: 'M', mrp: 999, price: 799 });
function bcLabels() {
  const out = [];
  bcState().lines.forEach(r => { const d = bcData(r); if (!d || !d.code) return; const n = Math.min(500, Math.max(0, Math.floor(num(r.copies)))); for (let k = 0; k < n; k++) out.push(d); });
  return out;
}
/* per-element position (mm) and size (%) — remembered separately for every sticker size */
const BC_PARTS = [['store', 'Store Name'], ['name', 'Product Name'], ['price', 'MRP / Price'], ['code', 'Barcode']];
const bcTune = k => ({ x: 0, y: 0, s: 100, ...((bcState()._prof.tune || {})[k] || {}) });
function bcLabelHTML(d, w, h, cls = '') {
  const F = bcState().fields, narrow = w < 30, fs = Math.max(6, Math.min(15, Math.round(Math.min(h * 0.3, w * 0.45)))), PX = 3.78, availMm = Math.max(4, w - 1.8);
  /* offsets are clamped so no element can be pushed outside the sticker border; the price line is auto-fitted to the width instead of being cut */
  const move = (t, wMm) => { const lx = Math.max(0, (w - 1.2 - (wMm || 0)) / 2), ly = h * 0.35; return `transform:translate(${r2(Math.max(-lx, Math.min(lx, num(t.x))))}mm,${r2(Math.max(-ly, Math.min(ly, num(t.y))))}mm)`; };
  const txt = (k, klass, html, plain, fit) => { const t = bcTune(k); let f = fs * num(t.s) / 100; if (fit) f = Math.max(5, Math.min(f, (availMm * PX) / ((String(plain).length || 1) * 0.6))); const wMm = Math.min(availMm, (String(plain).length * 0.6 * f) / PX); return `<div data-k="${k}" class="${klass}" style="font-size:${r2(f)}px;${move(t, wMm)}">${html}</div>`; };
  const code = bcTune('code'), nm = d.name + (F.color && d.color ? ' • ' + d.color : ''), store = S.settings.storeName || '';
  const price = [F.mrp ? 'MRP ' + money(d.mrp) : '', F.price ? 'SP ' + money(d.price) : ''].filter(Boolean);
  const sizeLine = F.size && d.size && !(F.variant && d.variant && String(d.variant).includes(d.size)) ? `<div class="bcl-v">Size: ${esc(d.size)}</div>` : '';
  return `<div class="bcl${cls}" style="width:${w}mm;height:${h}mm;font-size:${fs}px">${F.store ? txt('store', 'bcl-s' + (narrow && h >= 20 ? ' bcl-2' : ''), esc(store), store) : ''}${F.name ? txt('name', 'bcl-n' + (h >= 20 ? ' bcl-2' : ''), esc(nm), nm) : ''}${F.variant && d.variant ? `<div class="bcl-v">${esc(d.variant)}</div>` : ''}${sizeLine}<svg data-k="code" class="bc" data-code="${esc(d.code)}" data-num="${F.code ? 1 : 0}" style="${move(code, w * 0.9)} scale(${num(code.s) / 100})"></svg>${price.length ? (narrow ? price.map(p => txt('price', 'bcl-p', p, p, true)).join('') : txt('price', 'bcl-p', price.join(' | '), price.join(' | '), true)) : ''}</div>`;
}
function bcTuneHTML() {
  const inp = (k, f, v, min, max, step) => `<input type="number" min="${min}" max="${max}" step="${step}" value="${v}" class="border rounded w-full px-1 py-1 text-sm" oninput="A.bcTuneSet('${k}','${f}',this.value)">`;
  return `<div class="mt-3 border-t pt-2"><div class="flex justify-between items-center"><div class="${LBL}">Position &amp; font size (this sticker size)</div><button class="text-xs text-indigo-600 font-semibold" onclick="A.bcTuneReset()">Reset</button></div>
  <div class="grid grid-cols-4 gap-1 text-[11px] text-slate-500"><span></span><span>X mm (← −  + →)</span><span>Y mm (↑ −  + ↓)</span><span>Size %</span>${BC_PARTS.map(([k, l]) => { const t = bcTune(k); return `<span class="self-center font-semibold text-slate-700">${l}</span>${inp(k, 'x', t.x, -30, 30, .5)}${inp(k, 'y', t.y, -30, 30, .5)}${inp(k, 's', t.s, 40, 300, 5)}`; }).join('')}</div></div>`;
}
const bcTuneSave = () => LS.set('printSettings', PS);
A.bcTuneSet = (k, f, v) => {
  const n = parseFloat(v); if (!Number.isFinite(n)) return; const z = bcState()._prof.tune;
  z[k] = { ...bcTune(k), [f]: f === 's' ? Math.min(300, Math.max(40, n)) : Math.max(-30, Math.min(30, n)) }; bcProfSave(); bcRefresh();
};
A.bcTuneReset = () => { bcState()._prof.tune = {}; bcProfSave(); if ($('#pbCtl')) $('#pbCtl').innerHTML = pbCtlHTML(); else renderPage(); bcRefresh(); };
function drawBarcodes(root) {
  root.querySelectorAll('svg.bc').forEach(sv => {
    try {
      JsBarcode(sv, sv.dataset.code, { format: 'CODE128', width: 2, height: 50, displayValue: sv.dataset.num === '1', fontSize: 16, margin: 0, textMargin: 2 });
      sv.removeAttribute('width'); sv.removeAttribute('height'); sv.setAttribute('preserveAspectRatio', 'xMidYMid meet');
    } catch (e) { sv.outerHTML = `<div style="font:bold 12px monospace">${esc(sv.dataset.code)}</div>`; }
  });
}
function bcPagesHTML(labels, preview, maxPages) {
  const G = bcGeo(), B = bcState(), cls = preview ? ' prev-lbl' : '', cell = d => d ? bcLabelHTML(d, G.w, G.h, cls) : `<div style="width:${G.w}mm;height:${G.h}mm"></div>`, out = [];
  if (G.a4) {
    const arr = [...Array(Math.max(0, Math.floor(num(B.skip)))).fill(null), ...labels], pg = inner => `<div class="bc-page" style="width:210mm;height:296.6mm;padding:${G.mt}mm ${G.ml}mm">${inner}</div>`;
    for (let i = 0; i < arr.length && out.length < maxPages; i += G.per) out.push(pg(`<div style="display:grid;grid-template-columns:repeat(${G.cols},${G.w}mm);grid-auto-rows:${G.h}mm;column-gap:${G.gh}mm;row-gap:${G.gv}mm">${arr.slice(i, i + G.per).map(cell).join('')}</div>`));
    if (!out.length) out.push(pg(''));
  } else for (let i = 0; i < labels.length && out.length < maxPages; i += G.cols) out.push(`<div class="bc-row" style="width:${G.fitW}mm;height:${G.h}mm;gap:${G.gh}mm">${labels.slice(i, i + G.cols).map(cell).join('')}</div>`);
  return out;
}
function bcRefresh() {
  const el = $('#bcPrev'); if (!el) return;
  const B = bcState(), G = bcGeo(), labels = bcLabels(), total = labels.length, sample = total ? labels.slice(0, G.a4 ? G.per + 200 : G.cols * 3) : [bcDemo()];
  const pages = bcPagesHTML(sample, true, G.a4 ? 1 : 3), K = 3.7795, pxW = (G.a4 ? 210 : G.fitW) * K, pxH = (G.a4 ? 296.6 : G.h) * K, box = el.clientWidth || 560, s = Math.max(.2, Math.min(G.a4 ? 1.2 : 4, (box - 26) / pxW));
  el.innerHTML = `<div class="mx-auto" style="width:${pxW * s}px">${pages.map(p => `<div class="bg-white shadow mb-3" style="width:${pxW * s}px;height:${pxH * s}px;overflow:hidden"><div style="transform:scale(${s});transform-origin:0 0;width:${pxW}px;height:${pxH}px">${p}</div></div>`).join('')}</div>`;
  drawBarcodes(el);
  const nPages = G.a4 ? Math.max(1, Math.ceil((Math.floor(num(B.skip)) + total) / G.per)) : Math.ceil(total / G.cols), warn = G.a4 && G.fitW > 210.5;
  const info = $('#bcInfo');
  if (info) info.innerHTML = `${G.w}×${G.h} mm • ${total ? total + ' label(s)' : 'sample preview'}${G.a4 ? ` • ${G.cols}×${G.rows} = ${G.per}/page • ${nPages} page(s)` : ` • ${G.cols}-up • ${nPages} row(s)`}${warn ? '<div class="text-red-600 font-semibold">⚠ Columns × width + gaps + margins exceed A4 width (210mm)</div>' : ''}`;
}
function bcResHTML() {
  const q = bcState().q.trim().toLowerCase();
  if (!q) return '<div class="text-xs text-slate-400">Type a product name / barcode to add it. You can also open this page from Inventory (🏷) or right after a Purchase Entry.</div>';
  const l = S.items.filter(i => itemHay(i).includes(q)).slice(0, 10);
  return l.map(i => `<div class="border rounded-lg p-2 text-sm"><div class="font-semibold truncate">${esc(i.name)} <span class="text-xs text-slate-400">${esc(i.color)}</span></div><div class="flex flex-wrap gap-1 mt-1"><button class="sz" onclick="A.bcAdd('${i.id}','','')">＋ ${esc(i.sku)}${variantsOf(i).length ? ' (base)' : ''}</button>${variantsOf(i).map(v => `<button class="sz" onclick="A.bcAdd('${i.id}','${v.id}','')">＋ ${esc(v.label)} · ${esc(v.barcode)}</button>`).join('')}${variantsOf(i).length ? `<button class="sz !bg-indigo-50" onclick="A.bcAddAll('${i.id}')">＋ all</button>` : ''}</div></div>`).join('') || '<div class="text-xs text-slate-400">No match</div>';
}
function bcLinesHTML() {
  const B = bcState(); if (!B.lines.length) return '<div class="text-xs text-slate-400 py-2">No products added yet.</div>';
  return `<div class="scroll-x"><table class="tbl"><thead><tr><th>Product</th><th>Barcode</th><th>Size</th><th>Copies</th><th></th></tr></thead><tbody>${B.lines.map((r, i) => {
    const d = bcData(r); if (!d) return '';
    return `<tr><td><div class="font-semibold text-sm">${esc(d.name)}</div><div class="text-xs text-slate-500">${r.vkey ? esc(d.variant) + ' • ' : ''}${money(d.price)}</div></td><td class="font-mono">${esc(d.code)}</td>
    <td>${r.vkey ? '—' : `<select class="border rounded px-1 text-xs" onchange="A.bcRow(${i},'size',this.value)"><option value="">—</option>${SIZES.map(s => `<option value="${s}" ${r.size === s ? 'selected' : ''}>${sizeLabel(s)}</option>`).join('')}</select>`}</td>
    <td class="whitespace-nowrap"><button class="${BG} !px-2 !py-0" onclick="A.bcQty(${i},-1)">−</button> <input type="number" min="0" max="500" class="border rounded w-14 px-1 text-center" value="${r.copies}" oninput="A.bcRow(${i},'copies',this.value)"> <button class="${BG} !px-2 !py-0" onclick="A.bcQty(${i},1)">+</button></td><td><button class="text-red-500" onclick="A.bcRm(${i})">✕</button></td></tr>`;
  }).join('')}</tbody></table></div><div class="mt-2"><button class="${BG}" onclick="A.bcClear()">Clear list</button></div>`;
}
PAGES.barcode = () => {
  const B = bcState(), G = bcGeo(), F = B.fields, inp = `${IN} !py-1.5`, nf = (k, l, v, extra = '') => `<div><label class="${LBL}">${l}</label><input type="number" min="0" step="0.5" class="${inp}" value="${v}" oninput="A.bcSet('${k}',this.value)" ${extra}></div>`;
  const ctl = card(`<div class="font-semibold mb-2">3. Print mode, sticker size &amp; layout</div><div class="grid grid-cols-2 gap-3">
    <div class="col-span-2"><label class="${LBL}">Print Mode / Media</label><select class="${inp}" onchange="A.bcSet('mode',this.value,1)"><option value="die" ${B.mode === 'die' ? 'selected' : ''}>Die-Cut Sticker (roll / pre-cut labels)</option><option value="a4" ${B.mode === 'a4' ? 'selected' : ''}>A4 Sticker Sheet</option></select></div>
    <div class="col-span-2"><label class="${LBL}">Barcode Sticker Size</label><select class="${inp}" onchange="A.bcSet('size',this.value,1)">${Object.entries(BC_SIZES).map(([k, s]) => `<option value="${k}" ${B.size === k ? 'selected' : ''}>${s.label}</option>`).join('')}</select></div>
    ${B.size === 'custom' ? `${nf('cw', 'Width (mm)', B.cw)}${nf('ch', 'Height (mm)', B.ch)}` : ''}
    ${B.mode === 'die' ? `<div class="col-span-2"><label class="${LBL}">Stickers per row (Up)</label><div class="flex flex-wrap gap-1 items-center">${[1, 2, 3, 4].map(n => `<button class="sz ${num(B.cols) === n ? 'sel' : ''}" onclick="A.bcSet('cols',${n},1)">${n}-Up</button>`).join('')}<span class="text-xs text-slate-500 ml-2">custom:</span><input type="number" min="1" max="10" class="border rounded w-16 px-1 py-1 text-sm" value="${B.cols}" oninput="A.bcSet('cols',this.value)"></div></div>${nf('gapH', 'Gap between stickers (mm)', B.gapH)}`
      : `${nf('a4cols', 'Columns (stickers per row)', B.a4cols)}${nf('mT', 'Page margin — top (mm)', B.mT)}${nf('mL', 'Page margin — left (mm)', B.mL)}${nf('gapH', 'Horizontal gap (mm)', B.gapH)}${nf('gapV', 'Vertical gap (mm)', B.gapV)}${nf('skip', 'Skip first N stickers (used sheet)', B.skip)}`}
  </div><div class="mt-3"><div class="${LBL}">Show on sticker</div><div class="grid grid-cols-2 gap-1 text-sm">${BC_FIELDS.map(([k, l]) => `<label class="flex items-center gap-2"><input type="checkbox" ${F[k] ? 'checked' : ''} onchange="A.bcField('${k}',this.checked)"> ${l}</label>`).join('')}</div></div>${bcTuneHTML()}`);
  const html = title('🏷 Barcode Print', `<button class="${BP}" onclick="A.bcPrint()">🖨 Print Labels</button><button class="${BG}" onclick="A.bcSaveDefault()">💾 Save as default template</button><button class="${BG}" onclick="A.printSettings()">⚙ Print Settings</button>`) +
    `<div class="grid xl:grid-cols-5 gap-4"><div class="xl:col-span-2 space-y-4">${card(`<div class="font-semibold mb-2">1. Add products</div><input id="bcQ" class="${IN}" placeholder="🔍 Search name / barcode / variant" value="${esc(B.q)}" oninput="A.bcQ(this.value)" onkeydown="A.bcKey(event)" autocomplete="off"><div id="bcRes" class="mt-2 space-y-1 max-h-60 overflow-y-auto">${bcResHTML()}</div>`)}
    ${card(`<div class="font-semibold mb-2">2. Labels to print <span class="text-xs font-normal text-slate-500">(copies per product)</span></div><div id="bcLines">${bcLinesHTML()}</div>`)}${ctl}</div>
    <div class="xl:col-span-3"><div class="xl:sticky xl:top-2">${card(`<div class="flex flex-wrap items-center justify-between gap-2 mb-2"><div class="font-semibold">👁 Live Barcode Template Preview</div><div id="bcInfo" class="text-xs text-slate-500 text-right"></div></div><div id="bcPrev" class="bg-slate-200 rounded-lg p-3 overflow-auto max-h-[78vh]"></div>`)}</div></div></div>`;
  return { html, after: bcRefresh };
};
A.bcQ = v => { bcState().q = v; $('#bcRes').innerHTML = bcResHTML(); };
A.bcSet = (k, v, full) => {
  const B = bcState();
  if (['cw', 'ch', 'cols', 'gapH', 'gapV', 'mT', 'mL', 'a4cols', 'skip'].includes(k)) B[k] = v === '' ? '' : num(v); else B[k] = v;
  if (k === 'size' && v !== 'custom') { const s = BC_SIZES[v]; if (s) { B.cols = s.ups; B.a4cols = Math.max(1, Math.floor((210 - 2 * num(B.mL) + num(B.gapH)) / (s.w + num(B.gapH)))); } }
  if (k === 'mode' && v === 'a4') { const { w } = bcDims(); B.a4cols = Math.max(1, Math.floor((210 - 2 * num(B.mL) + num(B.gapH)) / (w + num(B.gapH)))); }
  if (full) renderPage(); else bcRefresh();
};
A.bcField = (k, v) => { bcState().fields[k] = !!v; bcRefresh(); };
A.bcAdd = (itemId, vkey, size, copies) => {
  const B = bcState(), it = S.items.find(i => i.id === itemId); if (!it) return;
  const ex = B.lines.find(x => x.itemId === itemId && (x.vkey || '') === (vkey || '') && (x.size || '') === (size || ''));
  const def = vkey ? num(it.sizeStock?.[vkey]) : sum(SIZES, s => it.sizeStock?.[s]);
  if (ex) { if (copies) ex.copies = copies; else toast('Already in the list', 'info'); }
  else B.lines.push({ itemId, vkey: vkey || '', size: size || '', copies: copies || 1 });
  if ($('#bcLines')) { $('#bcLines').innerHTML = bcLinesHTML(); bcRefresh(); }
};
A.bcAddAll = id => { const it = S.items.find(i => i.id === id); if (it) bcRowsFor(it).forEach(r => A.bcAdd(r.itemId, r.vkey, r.size, r.copies)); };
function bcRowsFor(it) {
  const rows = [], baseQty = sum(SIZES, s => it.sizeStock?.[s]);
  if (baseQty > 0 || !variantsOf(it).length) rows.push({ itemId: it.id, vkey: '', size: '', copies: 1 });
  variantsOf(it).forEach(v => rows.push({ itemId: it.id, vkey: v.id, size: '', copies: 1 }));
  return rows;
}
A.bcRow = (i, k, v) => { const r = bcState().lines[i]; if (!r) return; r[k] = k === 'copies' ? Math.max(0, Math.floor(num(v))) : v; bcRefresh(); };
A.bcRm = i => { bcState().lines.splice(i, 1); $('#bcLines').innerHTML = bcLinesHTML(); bcRefresh(); };
A.bcClear = () => { bcState().lines = []; $('#bcLines').innerHTML = bcLinesHTML(); bcRefresh(); };
A.bcOpen = rows => {
  if (!featOn('barcode')) return upgradeNotice('barcode');
  const B = bcState(); (rows || []).forEach(r => { const ex = B.lines.find(x => x.itemId === r.itemId && (x.vkey || '') === (r.vkey || '') && (x.size || '') === (r.size || '')); if (ex) ex.copies = r.copies || ex.copies; else B.lines.push({ itemId: r.itemId, vkey: r.vkey || '', size: r.size || '', copies: r.copies || 1 }); });
  if (S.page === 'barcode') renderPage(); else A.go('barcode');
};
A.labelForm = id => { const it = S.items.find(x => x.id === id); if (it) A.bcOpen(bcRowsFor(it)); };
A.bcSaveDefault = () => { const B = bcState(); Object.assign(PS, { bcMode: B.mode, bcSize: B.size, bcCw: B.cw, bcCh: B.ch, bcCols: B.cols, bcGapH: B.gapH, bcGapV: B.gapV, bcMT: B.mT, bcML: B.mL, bcA4Cols: B.a4cols, bcFields: { ...B.fields } }); LS.set('printSettings', PS); toast('Default barcode template saved'); };
A.bcPrint = () => {
  const labels = bcLabels(), G = bcGeo(); if (!labels.length) return toast('Add products and set the copies first', 'err');
  if (G.a4 && G.fitW > 210.5) return toast('Columns × sticker width + gaps + margins do not fit the A4 width. Reduce columns / gap / margin.', 'err');
  if (labels.length > 3000) return toast('Too many labels at once (max 3000)', 'err');
  printHTML(bcPagesHTML(labels, false, 1e9).join(''), '', true, G.pageCss);
  drawBarcodes($('#printArea')); setTimeout(() => window.print(), 350);
};
/* ===================== 11. POS BILLING ===================== */
const PM = [['Cash', 'Cash', 'F1'], ['Card', 'Card (Credit/Debit)', 'F2'], ['UPI', 'UPI / Online', 'F3'], ['Due', 'Due (বাকি)', 'F4'], ['Split', 'Split', '']];
const pf = v => parseFloat(String(v ?? '').replace(/[^0-9.\-]/g, '')) || 0;
const thumbImg = (src, cls = 'w-10 h-10') => src ? `<img src="${esc(src)}" data-zoom="1" title="Click to zoom" class="${cls} rounded-lg object-cover flex-shrink-0 cursor-zoom-in" onerror="this.style.display='none'">` : `<div class="${cls} rounded-lg bg-slate-100 flex items-center justify-center flex-shrink-0">👕</div>`;

PAGES.pos = () => {
  const c = posCalc(), hb = 'rounded-lg bg-white/20 hover:bg-white/35 px-2.5 py-0.5';
  const html = `<div class="fs-page border-2 border-indigo-400 rounded-xl bg-gradient-to-br from-indigo-50 via-sky-50 to-emerald-50 shadow p-1.5 !gap-1">
    <div class="flex flex-wrap items-center justify-between gap-1.5 rounded-lg bg-gradient-to-r from-indigo-600 to-violet-600 text-white px-2.5 py-0.5"><div class="flex items-center gap-2"><button class="${hb} text-sm" onclick="A.menu()">☰ Menu</button><h2 class="text-base font-bold">🧾 POS Billing</h2></div>
      <div class="flex flex-wrap gap-1 text-xs"><button class="${hb}" onclick="A.camScan('pos')">📷 Scan</button><button class="${hb} !bg-emerald-400/70" onclick="A.onlinePay()">📲 Online Pay (QR)</button><button class="${hb}" onclick="A.quickAdd('pos')">+ Quick Add <kbd>F8</kbd></button><button class="${hb}" onclick="A.recentBills()">🧾 Recent Bills</button><button class="${hb}" onclick="A.retForm()">↩ Return / Exchange</button><button class="${hb} desk-only" onclick="A.printSettings()">🖨 Print Settings</button><button class="${hb} desk-only" title="Keyboard shortcuts" onclick="A.posKeys()">⌨</button></div></div>
    <div id="posMeta" class="flex flex-wrap items-center gap-x-4 gap-y-0.5 bg-white border border-indigo-200 rounded-lg px-2.5 py-0.5 text-sm">${posMetaHTML()}</div>
    <div id="posCart" class="fs-body flex flex-col gap-1"><div class="grid lg:grid-cols-[minmax(0,1fr)_340px] lg:grid-rows-[minmax(0,1fr)] flex-1 min-h-0 gap-1.5 lg:gap-0">
      <div class="flex flex-col min-h-0 bg-white rounded-xl border border-sky-300 lg:rounded-r-none lg:border-r-[3px] lg:border-r-indigo-500 relative">
        <div class="bg-gradient-to-r from-sky-100 to-indigo-100 text-sky-800 text-center text-[10px] font-bold tracking-widest py-0.5 rounded-t-lg">ITEMS</div>
        <div class="px-2 py-1 flex flex-wrap gap-1.5 items-center">
          <div class="relative flex-1 min-w-[230px]"><input id="posQ" class="${IN} pr-16" placeholder="Scan barcode or search item name, then press Enter" value="${esc(S.pos.q)}" autocomplete="off" oninput="A.posQ(this.value)" onkeydown="if(event.key==='Enter')A.posScan(this.value)"><button class="absolute right-8 top-1/2 -translate-y-1/2 text-slate-400 px-1" title="Clear" onclick="A.posQClear()">✕</button><span class="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400">🔍</span>
            <div id="posGrid" class="${S.pos.q.trim() ? '' : 'hidden'} absolute z-30 left-0 right-0 top-full mt-1 bg-white border rounded-xl shadow-xl p-2 space-y-2 max-h-[60vh] overflow-y-auto">${posResults()}</div></div>
          <div class="flex flex-wrap gap-1 text-xs"><button class="${BP} !py-2 !px-3" onclick="A.camScan('pos')">📷 Scan</button><button class="${BG} !py-2 !px-3 sp-btn" title="Where the last scanned item goes" onclick="A.scanPosToggle()">${scanPosLbl()}</button>${can('canViewCostPrice') ? `<button class="${BG} !py-2 !px-3 pp-btn desk-only" title="Show purchase price in search" onclick="A.togglePP()">${ppLbl()}</button>` : ''}<button class="${BGR} !py-2 !px-3" onclick="A.onlinePay()">📲 Online Pay</button><button class="${BG} !py-2 !px-3" onclick="A.posHold()">⏸ Hold / Draft</button><button class="${BR} !py-2 !px-3" title="Remove every item from the cart" onclick="A.posClearCart()">🗑 Clear Cart</button><button id="heldBtn" class="${BG} !py-2 !px-3" onclick="A.heldList()">📋 Held Bills (${heldBills().length})</button><button class="${BG} !py-2 !px-3 desk-only" title="Customize Columns" onclick="A.posCols()">☰ Columns</button></div>
        </div>
        <div id="posTbl" class="px-2 pb-2 flex-1 min-h-0 flex flex-col">${posTblHTML(c)}</div>
      </div>
      <div id="posSide" class="min-h-0 overflow-y-auto lg:pl-3 space-y-2">${posSideHTML(c)}</div>
    </div>
    <div id="posBar" class="shrink-0 bg-white border-2 border-indigo-500 rounded-xl shadow px-2.5 py-1">${posBarHTML(c)}</div></div></div>`;
  return { html, after: () => { if (!can('canCreateBill')) toast('You can view POS but cannot create bills', 'info'); const q = $('#posQ'); if (q && !$('#modal')) q.focus(); } };
};
function posRender() {
  const t = $('#posTbl'); if (!t) return; const c = posCalc();
  const pm = $('#posMeta'); if (pm && !pm.contains(document.activeElement)) pm.innerHTML = posMetaHTML();
  t.innerHTML = posTblHTML(c); $('#posSide').innerHTML = posSideHTML(c); $('#posBar').innerHTML = posBarHTML(c);
  const hb = $('#heldBtn'); if (hb) hb.textContent = `📋 Held Bills (${heldBills().length})`;
  const pb = $('#profBtn'); if (pb) pb.classList.toggle('!bg-amber-200', !!S.pos.showProfit);
}
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && $('#modal')) { closeModal(); return; }
  if (S.page !== 'pos' || !S.user || !$('#posCart') || $('#modal') || document.body.classList.contains('app-min')) return;
  const k = e.key, pm = { F1: 'cash', F2: 'card', F3: 'upi' };
  if (pm[k]) { e.preventDefault(); A.posFill(pm[k]); const el = $('#pay_' + pm[k]); if (el) { el.focus(); el.select(); } }
  else if (k === 'F4') { e.preventDefault(); S.pos.pay = { cash: 0, upi: 0, card: 0 }; posRender(); toast('Payments cleared — the bill will be kept as Due (বাকি)', 'info'); }
  else if (k === 'F6') { e.preventDefault(); const d = $('#posBD'); if (d) d.focus(); }
  else if (k === 'F7') { e.preventDefault(); A.custForm(true); }
  else if (k === 'F8') { e.preventDefault(); A.quickAdd('pos'); }
  else if (k === 'F9') { e.preventDefault(); A.posCheckout(); }
  else if (k === '/' && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) { e.preventDefault(); const q = $('#posQ'); if (q) q.focus(); }
});

/* ---- display options (tick marks, remembered in localStorage) ---- */
function posGridRefresh() { const g = $('#posGrid'); if (!g) return; g.innerHTML = posResults(); g.classList.toggle('hidden', !S.pos.q.trim()); }
A.posQClear = () => { S.pos.q = ''; const q = $('#posQ'); if (q) { q.value = ''; q.focus(); } posGridRefresh(); };
function colPopHTML(kind) { return colPanel(kind || 'pos'); }
A.posViewReset = () => A.colReset('pos');
A.posKeys = () => modal('⌨ Keyboard shortcuts', `<div class="text-sm space-y-1"><div><kbd>/</kbd> search item</div><div><kbd>F1</kbd> Cash • <kbd>F2</kbd> Card • <kbd>F3</kbd> PhonePe/UPI (each fills the remaining amount) • <kbd>F4</kbd> clear payments (Due)</div><div><kbd>F6</kbd> Invoice discount • <kbd>F7</kbd> New customer</div><div><kbd>F8</kbd> Quick add product • <kbd>F9</kbd> Save &amp; Preview</div></div>`);
A.posView = (k, v) => { VIEW[k] = !!v; LS.set('posView', VIEW); posGridRefresh(); posRender(); };

/* ---- search results (nothing is listed until the user searches / scans) ---- */
function posResults() {
  const q = S.pos.q.trim().toLowerCase();
  if (!q) return `<div class="text-center text-slate-400 py-10 text-sm"><div class="text-4xl mb-2">🔍</div>Search a product (name / barcode) or scan a barcode and press Enter.<br>Matching items will appear here — pick a size / variant to add it to the cart.</div>`;
  const l = posItems().filter(i => itemPrefix(i, q)).sort((a, b) => String(a.name).localeCompare(String(b.name))).slice(0, 20);
  return l.length ? l.map(i => { const ks = keysOf(i).filter(k => availStock(i.id, k) > 0);
    return `<div class="border rounded-xl p-2 flex gap-2 bg-white">${VIEW.img ? thumbImg(i.photo, 'w-14 h-14') : ''}<div class="min-w-0 flex-1"><div class="font-semibold text-sm truncate">${esc(i.name)}</div><div class="text-xs text-slate-500">${esc(i.color)} ${esc(i.brand)} • Barcode ${esc(i.sku)}${ppOn() ? ` • <span class="opacity-70">PP: ${money(costOf(i, ks[0] || ''))}</span>` : ''}</div>
    <div class="flex flex-wrap gap-1 mt-1">${ks.length ? ks.map(k => `<button class="sz" onclick="A.posAdd('${i.id}','${k}')">${esc(vLabel(i, k))} <b>${availStock(i.id, k)}</b>${VIEW.sell ? ' · ' + money(priceOf(i, k)) : ''}${ppOn() ? ` <span class="text-[9px] text-amber-700 opacity-80">PP ${money(costOf(i, k))}</span>` : ''}</button>`).join('') : '<span class="text-xs text-red-500">Out of stock</span>'}</div></div></div>`; }).join('') : '<div class="text-slate-400 p-6 text-center">No matching item</div>';
}
A.posQ = v => { S.pos.q = v; posGridRefresh(); };
A.posScan = code => {
  const raw = String(code || '').trim(), c = raw.toLowerCase(); if (!c) return;
  let it = null, key = '';
  if (S.items.some(x => (x.sku || '').toLowerCase() === c && !posVisible(x))) return toast('This product is Inactive — make it Active in Inventory (or allow inactive products in Settings)', 'err');
  for (const x of posItems()) { if ((x.sku || '').toLowerCase() === c) { it = x; break; } const v = variantsOf(x).find(v => (v.barcode || '').toLowerCase() === c); if (v) { it = x; key = v.id; break; } }
  if (!it) {                                      // not a barcode — maybe a unique text match
    const m = posItems().filter(i => itemPrefix(i, c));
    if (m.length === 1) it = m[0]; else if (!m.length && looksBarcode(raw)) return A.bcAssign(raw); else return toast(m.length ? 'Select the item from the list below' : 'No item with that barcode', 'err');
  }
  const ks = key ? [key] : keysOf(it).filter(k => availStock(it.id, k) > 0);
  if (!ks.length) return toast('Out of stock', 'err');
  if (ks.length === 1) A.posAdd(it.id, ks[0]);
  else modal('Select size / variant — ' + esc(it.name), `<div class="flex flex-wrap gap-2">${ks.map(s => `<button class="${BP}" onclick="A.posAdd('${it.id}','${s}');A.closeModal()">${esc(vLabel(it, s))} (${availStock(it.id, s)})</button>`).join('')}</div>`);
  S.pos.q = ''; const q = $('#posQ'); if (q) { q.value = ''; if (!CAM.on) q.focus(); } posGridRefresh();
};
A.posAdd = (id, key) => {
  if (!can('canCreateBill')) return toast('No permission to bill', 'err');
  const it = S.items.find(i => i.id === id); if (!it) return; const st = availStock(id, key);
  const ln = S.pos.cart.find(l => l.itemId === id && l.size === key);
  if (ln) { if (ln.qty + num(ln.free) + 1 > st) return toast('Only ' + st + ' in stock', 'err'); ln.qty++; }
  else { if (st < 1) return toast('Out of stock', 'err'); S.pos.cart.push({ itemId: id, size: key, qty: 1, name: it.name, vlabel: vLabel(it, key), ...posRateDisc(it, key), free: 0 }); }
  if (S.pos.q) { S.pos.q = ''; const qi = $('#posQ'); if (qi) { qi.value = ''; qi.focus(); } posGridRefresh(); }
  posRender();
};

/* ---- cart actions ---- */
const keepStock = l => availStock(l.itemId, l.size);
/* A product is saved as MRP + selling price; its saved discount % = (1 - price / MRP). On the POS the Rate column shows the MRP
   and the Discount column shows that saved % (editable), so Rate x (1 - disc%) equals the saved selling price until the seller changes it. */
function posRateDisc(it, key) {
  const price = priceOf(it, key), mrp = mrpOf(it, key);
  if (mrp > price && price > 0) { const pct = Math.round((1 - price / mrp) * 1e6) / 1e4; return { price: mrp, mrp, dtxt: pct + '%' }; }
  return { price, mrp, dtxt: '' };
}
A.posQty = (i, d) => { const l = S.pos.cart[i], st = keepStock(l), q = l.qty + d; if (q + num(l.free) > st) return toast('Only ' + st + ' in stock', 'err'); if (q <= 0) S.pos.cart.splice(i, 1); else l.qty = q; posRender(); };
A.posQtySet = (i, v) => { const l = S.pos.cart[i], st = keepStock(l), q = Math.floor(num(v)); if (q <= 0) S.pos.cart.splice(i, 1); else if (q + num(l.free) > st) { toast('Only ' + st + ' in stock', 'err'); l.qty = Math.max(1, st - num(l.free)); } else l.qty = q; posRender(); };
A.posLine = (i, k, v) => { const l = S.pos.cart[i]; if (!l) return; l[k] = k === 'price' ? Math.max(0, num(v)) : v; posLive(); };   // live: price / discount typed by the seller (MRP stays locked)
A.posDisc = i => { const l = S.pos.cart[i]; if (!l) return; const v = val('dv_' + i).trim(); l.dtxt = v ? v + (val('du_' + i) === '%' ? '%' : '') : ''; posLive(); };
A.posChargeAdd = () => { const n = val('ch_n').trim(), a = Math.max(0, num(val('ch_a'))); if (!n || !a) return toast('Enter a charge name and amount', 'err'); S.pos.charges.push({ name: n, amt: a }); posRender(); };
A.posChargeRm = i => { S.pos.charges.splice(i, 1); posRender(); };
A.posPaidOld = () => { if (!S.pos.cart.length) return toast('Cart is empty', 'err'); if (['Due', 'Split'].includes(S.pos.payMode)) S.pos.payMode = 'Cash'; S.pos.tendered = posCalc().pay.cash; posRender(); toast('Marked as fully paid (' + S.pos.payMode + ')', 'info'); };
A.posFree = (i, v) => { const l = S.pos.cart[i]; if (!l) return; const st = keepStock(l); let f = Math.max(0, Math.floor(num(v))); if (l.qty + f > st) { f = Math.max(0, st - l.qty); toast('Only ' + st + ' in stock (billed + free)', 'err'); } l.free = f; posRender(); };
A.posRm = i => { S.pos.cart.splice(i, 1); posRender(); };
A.posSet = (k, v) => { S.pos[k] = v; posRender(); };
A.posPay = (k, v) => { S.pos.payMode = 'Multi'; S.pos.pay[k] = Math.max(0, num(v)); posLive(); };
A.posFill = k => { S.pos.payMode = 'Multi'; const c = posCalc(), cur = num(S.pos.pay[k]), rest = Math.max(0, c.total - (c.paid - cur)); S.pos.pay[k] = rest; const e = $('#pay_' + k); if (e) e.value = rest || ''; posLive(); };
A.posBD = v => { S.pos.billDisc = Math.max(0, num(v)); posLive(); };
A.posQD = (v, t) => { S.pos.billDisc = num(v); S.pos.discType = t; posRender(); };
A.posNum = (k, v) => { S.pos[k] = Math.max(0, num(v)); posLive(); };
A.posGiven = n => { S.pos.tendered = n === 'exact' ? posCalc().pay.cash : n; const e = $('#posGiven'); if (e) e.value = S.pos.tendered || ''; posLive(); };
A.posClear = () => { Object.assign(S.pos, { date: '', memo: '', editId: '', orig: null, cart: [], billDisc: 0, discType: '₹', cust: '', payMode: 'Multi', pay: { cash: 0, upi: 0, card: 0 }, exch: 0, tendered: 0, charges: [], waPhone: '', linkedOrder: '' }); posRender(); const m = $('#posMeta'); if (m) m.innerHTML = posMetaHTML(); };
A.posApplyCredit = n => { S.pos.exch = num(n); closeModal(); if (S.page !== 'pos') A.go('pos'); else posRender(); toast('Exchange credit ' + money(n) + ' applied to the current bill', 'info'); };

A.posEdit = i => {
  const l = S.pos.cart[i]; if (!l) return;
  const it = S.items.find(x => x.id === l.itemId) || {}, ks = it.id ? keysOf(it).filter(k => availStock(it.id, k) > 0 || k === l.size) : [l.size];
  const dt = String(l.dtxt ?? ''), isP = dt.includes('%'), canProd = it.id && can('canCreateEditStock');
  modal('✏️ Edit cart item', `<div class="text-xs font-bold text-slate-500 mb-2">THIS BILL LINE</div><div class="grid grid-cols-2 gap-3">
    <div class="col-span-2"><label class="${LBL}">Item name (shown on the bill)</label><input id="pe_n" class="${IN}" value="${esc(l.name)}"></div>
    <div><label class="${LBL}">Size / Variant</label><select id="pe_k" class="${IN}" onchange="A.posEditKey(${i},this.value)">${ks.map(k => `<option value="${k}" ${k === l.size ? 'selected' : ''}>${esc(it.id ? vLabel(it, k) : l.vlabel || k)} (${availStock(it.id, k)} in stock)</option>`).join('')}</select></div>
    <div><label class="${LBL}">Quantity</label><input id="pe_q" type="number" min="1" class="${IN}" value="${l.qty}"></div>
    <div><label class="${LBL}">Free Qty (no charge, stock is reduced)</label><input id="pe_f" type="number" min="0" class="${IN}" value="${num(l.free)}"></div>
    <div><label class="${LBL}">MRP ₹</label><input id="pe_m" type="number" min="0" class="${IN}" value="${num(l.mrp)}"></div>
    <div><label class="${LBL}">Rate / Selling Price ₹</label><input id="pe_p" type="number" min="0" class="${IN}" value="${num(l.price)}"></div>
    <div><label class="${LBL}">Discount</label><div class="flex"><input id="pe_dv" type="number" min="0" step="any" class="${IN} rounded-r-none" value="${dt ? pf(dt) : ''}"><select id="pe_du" class="border rounded-r-lg px-2 text-sm"><option value="₹" ${isP ? '' : 'selected'}>₹</option><option value="%" ${isP ? 'selected' : ''}>%</option></select></div></div></div>
    ${canProd ? `<details class="mt-4 border rounded-xl p-3"><summary class="cursor-pointer font-semibold text-indigo-700">📦 Edit the product itself — all Add Item options (category, brand, color, barcode, cost, GST, stock, variants, photos…)</summary><label class="flex items-center gap-2 text-sm font-semibold mt-3"><input id="pe_sp" type="checkbox"> Save these product changes to inventory when I press Save</label><div class="mt-3">${itemFieldsHTML(it.id)}</div></details>` : ''}
    <div class="flex justify-between gap-2 mt-4"><button class="${BR}" onclick="A.posRm(${i});A.closeModal()">🗑 Remove</button><div class="flex gap-2"><button class="${BG}" onclick="A.closeModal()">Cancel</button><button class="${BP}" onclick="A.posEditSave(${i})">Save</button></div></div>`, true);
};
A.posEditKey = (i, k) => { const l = S.pos.cart[i], it = S.items.find(x => x.id === l.itemId); if (!it) return; const d = posRateDisc(it, k); $('#pe_p').value = d.price; $('#pe_m').value = d.mrp; $('#pe_dv').value = d.dtxt ? pf(d.dtxt) : ''; $('#pe_du').value = '%'; };
A.posEditSave = i => run(async () => {
  const l = S.pos.cart[i]; if (!l) return; const it = S.items.find(x => x.id === l.itemId) || {}, k = val('pe_k') || l.size, q = Math.floor(num(val('pe_q'))), f = Math.max(0, Math.floor(num(val('pe_f')))), st = availStock(it.id, k);
  if (q < 1) throw new Error('Quantity must be at least 1'); if (it.id && q + f > st) throw new Error('Only ' + st + ' in stock (billed + free)');
  if (it.id && chk('pe_sp')) await itemSaveCore(it.id);              // product-level changes go to inventory
  if (k !== l.size) { l.size = k; l.vlabel = vLabel(it, k); }
  const dv = val('pe_dv').trim();
  l.name = val('pe_n').trim() || it.name || l.name; l.qty = q; l.free = f; l.mrp = Math.max(0, num(val('pe_m'))); l.price = Math.max(0, num(val('pe_p'))); l.dtxt = dv ? dv + (val('pe_du') === '%' ? '%' : '') : '';
  const dup = S.pos.cart.findIndex((x, n) => n !== i && x.itemId === l.itemId && x.size === l.size);
  if (dup >= 0) { S.pos.cart[dup].qty = Math.min(st || 1e9, S.pos.cart[dup].qty + l.qty); S.pos.cart.splice(i, 1); }
  closeModal(); posRender();
});

/* ---- totals ---- */
function posCalc() {
  const p = S.pos;
  const lines = p.cart.map(l => {
    const it = S.items.find(i => i.id === l.itemId) || {}, gross = num(l.price) * l.qty, dt = String(l.dtxt ?? ''), raw = dt.includes('%') ? gross * pf(dt) / 100 : pf(dt), disc = Math.round(Math.min(gross, Math.max(0, raw)) * 100) / 100;
    return { ...l, it, gross, disc, net: gross - disc };
  });
  const sub = sum(lines, l => l.net), mrpTotal = sum(lines, l => num(l.mrp) * l.qty);
  let bd = p.discType === '%' ? sub * num(p.billDisc) / 100 : num(p.billDisc); bd = Math.min(Math.max(0, bd), sub);
  const exchRaw = Math.max(0, num(p.exch)), exch = Math.min(exchRaw, sub - bd), ex = sum(p.charges || [], x => x.amt), total = Math.round(sub - bd - exch + ex), ratio = sub ? (sub - bd - exch) / sub : 1;
  const tax = sum(lines, l => l.net * ratio * num(l.it.gst) / (100 + num(l.it.gst)));
  const m = p.payMode; let pay, paid, change = 0;
  if (m === 'Cash') pay = { cash: total, upi: 0, card: 0, due: 0 }; else if (m === 'UPI') pay = { cash: 0, upi: total, card: 0, due: 0 };
  else if (m === 'Card') pay = { cash: 0, upi: 0, card: total, due: 0 }; else if (m === 'Due') pay = { cash: 0, upi: 0, card: 0, due: total };
  else { const c = num(p.pay.cash), u = num(p.pay.upi), k = num(p.pay.card); paid = c + u + k; change = Math.max(0, paid - total); pay = { cash: Math.max(0, c - change), upi: u, card: k, due: Math.max(0, total - paid) }; }   // Cash + PhonePe + Card, any mix
  if (paid === undefined) paid = pay.cash + pay.upi + pay.card;
  const rb = sub ? (sub - bd) / sub : 1;
  lines.forEach(l => { l.lcost = costOf(l.it, l.size) * (l.qty + num(l.free)); l.eff = l.net * rb; l.profit = l.eff - l.lcost; });
  const pl = lines.filter(l => l.lcost > 0), profit = sum(pl, l => l.profit), pbase = sum(pl, l => l.eff);
  return { lines, sub, bd, exch, excess: exchRaw - exch, total, ratio, tax, pay, paid, change, mrpTotal, qty: sum(lines, l => l.qty), free: sum(lines, l => num(l.free)), ex, saved: Math.max(0, mrpTotal - (sub - bd)), profit, pbase, pMissing: lines.length - pl.length };
}
const savedTxt = l => { const s = num(l.mrp) * l.qty - l.net; return s > 0.5 ? 'saved ' + money(s) : ''; };
function posLive() {
  const c = posCalc();
  c.lines.forEach((l, i) => { const a = $('#la_' + i); if (a) a.textContent = money(l.net); const s = $('#ls_' + i); if (s) s.textContent = savedTxt(l); const pp = $('#lp_' + i); if (pp) pp.innerHTML = profitCell(l); const nr = $('#ln_' + i); if (nr) nr.textContent = money(l.qty ? l.net / l.qty : 0); const np = $('#lnp_' + i); if (np) np.textContent = money(l.qty ? l.net / l.qty * 100 / (100 + num(l.it.gst)) : 0); });
  [['#posTot', posTotHTML(c)], ['#posSum', posSumHTML(c)], ['#posPaySum', posPaySumHTML(c)], ['#posChg', posChgHTML(c)], ['#posBarQty', c.qty + (c.free ? ' + ' + c.free + ' free' : '')], ['#posBarMrp', money(c.mrpTotal)], ['#posBarDisc', money(c.saved)], ['#posBarTot', money(c.total)], ['#posBarSave', money(c.saved)], ['#posBarProf', profBarHTML(c)], ['#posExchRes', posExchRes(c)]].forEach(([s, h]) => { const e = $(s); if (e) e.innerHTML = h; });
}
const profitCell = l => l.lcost > 0 && l.eff > 0 ? `<span class="${l.profit < 0 ? 'text-red-600' : 'text-emerald-700'} font-semibold">${money(l.profit)}</span><div class="text-[10px] opacity-70">${(l.profit / l.eff * 100).toFixed(1)}%</div>` : '<span class="text-slate-400">—</span>';
const profitOn = () => S.pos.showProfit && can('canViewProfit');
function posTblHTML(c) {
  const body = isMob() ? posCardsHTML(c) : posDeskHTML(c);
  return `${S.pos.colOpen ? colPopHTML('pos') : ''}${body}`;
}
/* summary line under the table: Total Qty / Total MRP / Total Discount (vs MRP) / Final Price */
const posSumHTML = c => `<div class="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center text-xs bg-slate-50 border rounded-lg p-2"><div><div class="text-slate-500">Total Quantity</div><b class="text-base">${c.qty} pcs${c.free ? ' + ' + c.free + ' free' : ''}</b></div><div><div class="text-slate-500">Total MRP</div><b class="text-base">${money(c.mrpTotal)}</b></div><div><div class="text-slate-500">Total Discount</div><b class="text-base text-emerald-700">${money(c.saved)}</b></div><div><div class="text-slate-500">Final Price</div><b class="text-base text-indigo-700">${money(c.total)}</b></div></div>`;
const posTotHTML = c => `<div class="text-sm space-y-1"><div class="flex justify-between"><span>Subtotal</span><span>${money(c.sub)}</span></div><div class="flex justify-between"><span>Bill discount</span><span>− ${money(c.bd)}</span></div>${c.exch > 0 ? `<div class="flex justify-between text-emerald-700"><span>Exchange / Return credit</span><span>− ${money(c.exch)}</span></div>` : ''}${c.ex > 0 ? `<div class="flex justify-between"><span>Extra charges</span><span>+ ${money(c.ex)}</span></div>` : ''}<div class="flex justify-between text-xs text-slate-500"><span>incl. GST</span><span>${money(c.tax)}</span></div>${c.saved > 0 ? `<div class="flex justify-between text-xs text-emerald-600"><span>Total saved vs MRP</span><span>${money(c.saved)}</span></div>` : ''}
  <div class="flex justify-between text-xl font-bold text-indigo-700"><span>TOTAL</span><span>${money(c.total)}</span></div></div>`;
const posDueHTML = c => c.pay.due > 0 ? `<div class="text-sm text-red-600 font-semibold mb-2">Due (বাকি): ${money(c.pay.due)} ${S.pos.cust ? '' : '— select a customer'}</div>` : '';
function posExchRes(c) {
  const given = num(S.pos.tendered), need = c.pay.cash, diff = given - need;
  const eq = `<div class="text-xs text-slate-600">Bill ${money(c.sub - c.bd)}${c.exch > 0 ? ' − Exchange ' + money(c.exch) : ''} = <b>Payable ${money(c.total)}</b>${c.excess > 0 ? ` <span class="text-amber-600">• credit exceeds bill by ${money(c.excess)} (refund it separately)</span>` : ''}</div>`;
  if (!given) return eq + `<div class="text-xs text-slate-500 mt-1">${need > 0 ? 'Enter the amount the customer gave to see the change.' : 'No cash portion in this payment.'}</div>`;
  if (need <= 0) return eq + `<div class="text-sm text-slate-600 mt-1">No cash payable in this payment mode.</div>`;
  return eq + (diff >= 0 ? `<div class="mt-2 rounded-xl bg-emerald-600 text-white text-center py-3"><div class="text-xs opacity-90">Cash to return to customer</div><div class="text-3xl font-extrabold">${money(diff)}</div><div class="text-xs opacity-90">${money(given)} given − ${money(need)} bill</div></div>` : `<div class="mt-2 rounded-xl bg-red-600 text-white text-center py-3"><div class="text-xs opacity-90">Customer still has to pay</div><div class="text-3xl font-extrabold">${money(-diff)}</div></div>`);
}
const sbox = (t, cls, inner) => `<div class="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden"><div class="${cls} text-center text-[11px] font-bold tracking-wide py-1">${t}</div><div class="p-2.5">${inner}</div></div>`;
function posChgHTML(c) {
  const given = num(S.pos.tendered), need = c.pay.cash, diff = given - need;
  if (!given || need <= 0) return '₹0'; return diff >= 0 ? `<span class="text-emerald-700">${money(diff)}</span>` : `<span class="text-red-600">Short ${money(-diff)}</span>`;
}
const posPaySumHTML = c => `<div class="grid grid-cols-3 gap-1 text-center"><div class="rounded-lg bg-indigo-50 border border-indigo-200 py-1"><div class="text-[10px] text-slate-500">Final Price</div><b class="text-indigo-700">${money(c.total)}</b></div><div class="rounded-lg bg-emerald-50 border border-emerald-200 py-1"><div class="text-[10px] text-slate-500">Total Paid</div><b class="text-emerald-700">${money(c.paid)}</b></div><div class="rounded-lg py-1 border ${c.pay.due > 0 ? 'bg-red-50 border-red-300' : 'bg-emerald-50 border-emerald-200'}"><div class="text-[10px] text-slate-500">Due / Remaining</div><b class="${c.pay.due > 0 ? 'text-red-600' : 'text-emerald-700'}">${money(c.pay.due)}</b></div></div>${c.change > 0 ? `<div class="mt-1.5 rounded-xl bg-emerald-600 text-white text-center py-1.5"><div class="text-[10px] uppercase tracking-widest opacity-90">Return change to customer</div><div class="text-2xl font-extrabold leading-tight">${money(c.change)}</div></div>` : ''}${c.pay.due > 0 && c.lines.length && !S.pos.cust ? '<div class="text-[11px] text-red-600 mt-1">Select a saved customer to keep this as a due (বাকি) bill.</div>' : ''}`;
function posSideHTML(c) {
  const p = S.pos, cu = S.customers.find(x => x.id === p.cust);
  const pay = (k, ic, l, f) => `<div class="flex items-center gap-1.5"><label class="w-[112px] text-xs font-bold text-slate-700 whitespace-nowrap">${ic} ${l} <kbd>${f}</kbd></label><input id="pay_${k}" type="number" min="0" class="${IN} !py-1.5" placeholder="0" value="${p.pay[k] || ''}" oninput="A.posPay('${k}',this.value)"><button class="sz !px-2 whitespace-nowrap" title="Put the remaining amount here" onclick="A.posFill('${k}')">Rest</button></div>`;
  return sbox('CUSTOMER DETAILS', 'bg-slate-200 text-slate-700', `${posCustPicker()}<div class="flex items-center gap-2"><div class="flex-1 text-xs text-slate-500 truncate">📞 ${cu?.phone ? esc(cu.phone) : 'Phone (optional)'}</div><button class="${BG} !py-1 !px-2 text-xs" onclick="A.custForm(true)">+ New <kbd>F7</kbd></button></div>`) +
  sbox('PAYMENT  (Cash + PhonePe + Card)', 'bg-emerald-200 text-emerald-900', `<div class="space-y-1.5">${pay('cash', '💵', 'Cash', 'F1')}${pay('upi', '📱', 'PhonePe', 'F3')}${pay('card', '💳', 'Card', 'F2')}</div><div id="posPaySum" class="mt-2">${posPaySumHTML(c)}</div>`) +
  sbox('EXTRA CHARGES &amp; DISCOUNT', 'bg-amber-200 text-amber-900', `<div class="flex gap-1.5 mb-1.5"><div class="flex-1"><label class="text-[10px] font-semibold text-slate-600">Invoice Discount <kbd>F6</kbd></label><div class="flex"><input id="posBD" type="number" min="0" class="${IN} !py-1.5 rounded-r-none" value="${p.billDisc || ''}" oninput="A.posBD(this.value)"><select class="border rounded-r-lg px-1 text-sm" onchange="A.posSet('discType',this.value)"><option ${p.discType === '₹' ? 'selected' : ''}>₹</option><option ${p.discType === '%' ? 'selected' : ''}>%</option></select></div></div><div class="w-24"><label class="text-[10px] font-semibold text-slate-600">Exchange ₹</label><input id="posEx" type="number" min="0" class="${IN} !py-1.5" value="${p.exch || ''}" oninput="A.posNum('exch',this.value)" placeholder="0"></div></div>
    <div class="flex flex-wrap gap-1 mb-1.5 text-xs">${[['5', '%'], ['10', '%'], ['15', '%'], ['20', '%'], ['50', '₹'], ['100', '₹']].map(([v, t]) => `<button class="sz" onclick="A.posQD('${v}','${t}')">${t === '₹' ? '₹' + v : v + '%'}</button>`).join('')}<button class="sz" onclick="A.posQD('0','₹')">✕</button></div>
    ${(p.charges || []).map((x, i) => `<div class="flex items-center gap-2 text-xs mb-1"><span class="flex-1 truncate">${esc(x.name)}</span><b>${money(x.amt)}</b><button class="text-red-500" onclick="A.posChargeRm(${i})">✕</button></div>`).join('')}<div class="flex gap-1"><input id="ch_n" class="${IN} !py-1.5" placeholder="Extra charge (packing…)" autocomplete="off"><input id="ch_a" type="number" min="0" class="${IN} !py-1.5 !w-16" placeholder="₹"><button class="${BG} !px-2" onclick="A.posChargeAdd()">+</button></div>`);
}

const profBarHTML = c => `<span class="${c.profit < 0 ? 'text-red-600' : 'text-emerald-700'}">${c.pbase > 0 || c.profit ? money(c.profit) + (c.pbase > 0 ? ' (' + (c.profit / c.pbase * 100).toFixed(1) + '%)' : '') : '—'}</span>`;
const barCell = (l, id, v, cls = '') => `<div class="text-center px-3 border-r-2 border-slate-200 last:border-0"><div class="text-[10px] uppercase tracking-wider text-slate-500">${l}</div><div id="${id}" class="text-base md:text-xl font-extrabold ${cls}">${v}</div></div>`;
function posBarHTML(c) {
  const p = S.pos, ok = can('canCreateBill') && c.lines.length;
  return `${profitOn() ? `<div class="mb-2 rounded-lg bg-amber-50 border border-amber-300 px-3 py-1 text-sm flex flex-wrap justify-between gap-2"><span>✂️ Total profit margin of the cart${c.pMissing ? ` <span class="text-xs text-slate-500">(${c.pMissing} item(s) without cost not counted)</span>` : ''}</span><b id="posBarProf">${profBarHTML(c)}</b></div>` : ''}
  <div class="flex flex-wrap items-center gap-2"><button class="${BG} !px-3 !py-2 text-lg ${p.showProfit ? '!bg-amber-200' : ''}" title="Show / hide profit margin (click again to hide)" onclick="A.posProfit()">✂️</button>
    <div class="flex items-center">${barCell('Total Quantity', 'posBarQty', c.qty + (c.free ? ' + ' + c.free + ' free' : ''))}${barCell('Total MRP', 'posBarMrp', money(c.mrpTotal))}${barCell('Total Discount', 'posBarDisc', money(c.saved), 'text-emerald-700')}${barCell('Final Price', 'posBarTot', money(c.total), 'text-indigo-700 !text-2xl md:!text-3xl')}</div>
    <div class="rounded-xl bg-emerald-600 text-white px-4 py-1 text-center leading-tight shadow"><div class="text-[10px] uppercase tracking-widest opacity-90">You Save</div><div id="posBarSave" class="text-xl md:text-2xl font-extrabold">${money(c.saved)}</div></div>
    <div class="ml-auto flex gap-2"><button class="${BP} !px-5 !py-2" ${ok ? '' : 'disabled style="opacity:.5"'} onclick="A.posCheckout()">👁 Save &amp; Preview <kbd>F9</kbd></button><button class="${BR} !px-4 !py-2" title="Remove every item from the cart" onclick="A.posClearCart()">🗑 Clear Cart</button><button class="${BG} !px-5 !py-2" onclick="A.posClear()">Cancel</button></div></div>`;
}

/* ---- Hold / Draft bills (kept per store in this browser's localStorage) ---- */
const heldKey = () => 'heldBills_' + SID;
const heldBills = () => LS.get(heldKey(), []);
function holdSnapshot(note) {
  const p = S.pos, c = posCalc(), cu = S.customers.find(x => x.id === p.cust);
  return { date: p.date, memo: p.memo, id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), ts: Date.now(), note: note || '', custName: cu?.name || 'Walk-in', total: c.total, qty: c.qty, cart: JSON.parse(JSON.stringify(p.cart)), cust: p.cust, billDisc: p.billDisc, discType: p.discType, payMode: p.payMode, pay: { ...p.pay }, exch: p.exch, tendered: p.tendered, charges: JSON.parse(JSON.stringify(p.charges || [])) };
}
A.posCols = () => { S.pos.colOpen = !S.pos.colOpen; posRender(); };
A.posProfit = () => { if (!can('canViewProfit')) return toast('You do not have permission to view profit', 'err'); S.pos.showProfit = !S.pos.showProfit; posRender(); };
A.posHold = () => {
  if (S.pos.editId) return toast('Save or stop editing the old bill first', 'err');
  if (!S.pos.cart.length) return toast('Cart is empty — nothing to hold', 'err');
  const cu = S.customers.find(x => x.id === S.pos.cust);
  modal('⏸ Hold bill / Save as draft', `<div class="text-sm text-slate-600 mb-2">${cu ? 'Customer: <b>' + esc(cu.name) + '</b> • ' : ''}${S.pos.cart.length} line(s) • <b>${money(posCalc().total)}</b></div><label class="${LBL}">Note (optional)</label><input id="hb_n" class="${IN}" placeholder="e.g. red kurti customer, will return in 10 min" autocomplete="off" onkeydown="if(event.key==='Enter')A.posHoldSave()"><div class="flex justify-end gap-2 mt-4"><button class="${BG}" onclick="A.closeModal()">Cancel</button><button class="${BP}" onclick="A.posHoldSave()">Hold &amp; start new bill</button></div>`);
  setTimeout(() => { const e = $('#hb_n'); if (e) e.focus(); }, 60);
};
A.posHoldSave = () => { const l = heldBills(); l.unshift(holdSnapshot(val('hb_n').trim())); LS.set(heldKey(), l.slice(0, 50)); closeModal(); A.posClear(); toast('Bill held — start the next customer'); };
A.heldList = () => {
  const l = heldBills();
  modal(`📋 Held Bills (${l.length})`, l.length ? `<div class="space-y-2">${l.map(h => `<div class="border rounded-xl p-3 flex items-center gap-3"><div class="min-w-0 flex-1 cursor-pointer" onclick="A.heldLoad('${h.id}')"><div class="font-semibold text-sm truncate">${esc(h.custName)}${h.note ? ' — ' + esc(h.note) : ''}</div><div class="text-xs text-slate-500">${fdt(h.ts)} • ${h.qty} pcs</div></div><div class="font-bold text-indigo-700">${money(h.total)}</div><button class="${BP} !py-1" onclick="A.heldLoad('${h.id}')">Load</button><button class="${BR} !py-1" title="Delete" onclick="A.heldDel('${h.id}')">🗑</button></div>`).join('')}</div><p class="text-xs text-slate-500 mt-3">Stock is not reserved while a bill is on hold; quantities are re-checked against current stock when you load it.</p>` : '<div class="text-center text-slate-400 py-6">No held bills</div>');
};
A.heldDel = id => { LS.set(heldKey(), heldBills().filter(x => x.id !== id)); A.heldList(); posRender(); };
A.heldLoad = id => {
  if (S.pos.editId) return toast('Save or stop editing the old bill first', 'err');
  let l = heldBills(); const h = l.find(x => x.id === id); if (!h) return;
  l = l.filter(x => x.id !== id);
  if (S.pos.cart.length) l.unshift(holdSnapshot('Auto-held when another bill was loaded'));   // never lose the current cart
  LS.set(heldKey(), l.slice(0, 50));
  let cut = false;
  const cart = (h.cart || []).map(x => { const st = keepStock(x); if (st <= 0) { cut = true; return null; } if (x.qty > st) { x.qty = st; cut = true; } if (x.qty + num(x.free) > st) { x.free = Math.max(0, st - x.qty); cut = true; } return x; }).filter(Boolean);
  Object.assign(S.pos, { date: h.date || '', memo: h.memo || '', cart, cust: h.cust || '', billDisc: h.billDisc || 0, discType: h.discType || '₹', payMode: 'Multi', pay: h.pay || { cash: 0, upi: 0, card: 0 }, exch: h.exch || 0, tendered: h.tendered || 0, charges: h.charges || [] });
  closeModal(); posRender();
  toast(cut ? 'Held bill loaded — some quantities were reduced to current stock' : 'Held bill loaded', cut ? 'info' : 'ok');
};

/* ---- bill totals shared by invoice + WhatsApp (works for saved sales too) ---- */
const LAST = {};                                    // the bill just saved (so the preview never waits for the Firestore snapshot)
const getSale = id => S.sales.find(x => x.id === id) || (LAST.sale && LAST.sale.id === id ? LAST.sale : null);
const lineAmt = l => Math.max(0, num(l.price) * l.qty - num(l.disc));
const billTot = s => { const qty = sum(s.lines, l => l.qty), mrp = sum(s.lines, l => (num(l.mrp) || num(l.price)) * l.qty); return { qty, free: sum(s.lines, l => num(l.free)), mrp, saved: Math.max(0, mrp - (num(s.subtotal) - num(s.billDisc))) }; };
const billWaText = (s, link) => {
  const T = billTot(s), st = S.settings, method = s.payMode || '';
  return [`🧾 *${st.storeName}*`, st.phone ? 'Ph: ' + st.phone : null, 'Bill No: ' + s.no, 'Date: ' + fdt(s.ts), s.customerName && s.customerName !== 'Walk-in' ? 'Customer: ' + s.customerName : null, '', 'Items:',
    ...s.lines.map((l, n) => `${n + 1}. ${l.name} (${lineLbl(l, itemOf(l))}) × ${l.qty}${num(l.free) ? ' (+' + l.free + ' free)' : ''} = ${money(lineAmt(l))}`), '',
    'Total Quantity: ' + T.qty + ' pcs', 'Total MRP: ' + money(T.mrp), T.saved > 0 ? 'Total Discount / Saved: ' + money(T.saved) : null, num(s.exchAdj) ? 'Exchange adj.: − ' + money(s.exchAdj) : null, ...(s.charges || []).map(x => x.name + ': + ' + money(x.amt)),
    '*Final Price: ' + money(s.total) + '*', method ? 'Payment: ' + method : null, num(s.payments?.due) ? 'Due (বাকি): ' + money(s.payments.due) : null, '',
    link ? 'View your receipt online: ' + link : null, S.store && featOn('online') ? 'Shop online: ' + storeLink() : null, 'Thank you! Visit again 🙏'].filter(x => x !== null).join('\n');
};
/* public receipt: an unguessable copy of the bill (no cost / profit / customer phone) saved once per bill, opened by link */
async function receiptLink(s) {
  const mk = 'rcptMap_' + SID, map = LS.get(mk, {}); let rid = map[s.id];
  if (!rid) {
    rid = rndStr(20); const st = S.settings;
    const sale = { no: s.no, ts: num(s.ts), customerName: s.customerName || 'Walk-in', lines: s.lines.map(l => ({ name: l.name || '', hsn: l.hsn || '', gst: num(l.gst), vlabel: lineLbl(l, itemOf(l)) || '', size: l.size || '', qty: num(l.qty), free: num(l.free), price: num(l.price), mrp: num(l.mrp), disc: num(l.disc) })), subtotal: num(s.subtotal), billDisc: num(s.billDisc), exchAdj: num(s.exchAdj), charges: (s.charges || []).map(x => ({ name: x.name || '', amt: num(x.amt) })), delivery: num(s.delivery), total: num(s.total), tax: num(s.tax), customerGstin: s.customerGstin || '', payments: { cash: num(s.payments?.cash), upi: num(s.payments?.upi), card: num(s.payments?.card), due: num(s.payments?.due) }, payMode: s.payMode || '', tendered: num(s.tendered), change: num(s.change) };
    await setDoc(sdoc('receipts', rid), { createdAt: Date.now(), saleNo: s.no, store: { storeName: st.storeName || '', tagline: st.tagline || '', address: st.address || '', phone: st.phone || '', gstin: st.gstin || '', footer: st.footer || '', upiId: st.upiId || '', bankHolder: st.bankHolder || '', bankName: st.bankName || '', bankAcc: st.bankAcc || '', bankIfsc: st.bankIfsc || '', showBank: !!st.showBank }, sale });
    map[s.id] = rid; LS.set(mk, map);
  }
  return base() + '?store=' + encodeURIComponent(SID) + '&view=receipt&r=' + rid;
}
A.invWa = id => run(async () => {
  const s = getSale(id); if (!s) throw new Error('Bill not found yet, try again');
  const ph = val('ip_ph').trim(); if (ph.replace(/\D/g, '').length < 10) throw new Error('Enter a valid WhatsApp number');
  const auto = waOn('receipt') && featOn('whatsapp') && !WS.cfg, win = auto ? null : window.open('', '_blank');   // opened inside the click so pop-up blockers allow it
  let link = ''; try { link = await receiptLink(s); } catch (e) { console.error(e); toast('Online receipt link could not be created (publish the updated firestore.rules) — message sent without it', 'info'); }
  let text = billWaText(s, link);
  { const st = await waStoreBill(s, ph, link); if (st === 'sent') { try { win && win.close(); } catch (e) { } return toast('Invoice sent on WhatsApp'); } if (st && st.text) text = st.text; }
  if (auto) {                                                         // WhatsApp automation API configured → send automatically
    try { await waRelay({ action: 'send', to: waPhone(ph), text, storeId: SID, kind: 'receipt' }); return toast('Invoice sent on WhatsApp'); }
    catch (e) { console.error(e); toast('Auto-send failed — opening WhatsApp instead', 'info'); }
  }
  const url = wa(ph, text);
  if (win) win.location.href = url; else if (!window.open(url, '_blank')) toast('Pop-up blocked — allow pop-ups to open WhatsApp', 'err');   // fallback: wa.me with the ready message
});
A.setDefaultPaper = f => run(async () => {
  f = normPaper(f); PS.paper = f; LS.set('printSettings', PS);
  const nm = { '58': 'Thermal 58mm', '80': 'Thermal 80mm', a4: 'A4', a5: 'A5' }[f];
  if (isOwner()) { await setDoc(sdoc('meta', 'settings'), { invoiceFormat: f }, { merge: true }); S.settings.invoiceFormat = f; toast('Default invoice size: ' + nm + ' (saved in store settings)'); }
  else toast('Default invoice size: ' + nm + ' (saved on this device — only the owner can change the store default)', 'info');
  if (IPV.id) A.invPreview(IPV.id, f, IPV.fresh);
});

/* ---- checkout ---- */
A.posCheckout = () => run(async () => {
  if (!can('canCreateBill')) throw new Error('No permission');
  if ($('#modal')) return;
  const c = posCalc(), p = S.pos; if (!c.lines.length) throw new Error('Cart is empty');
  const old = p.editId ? saleGuard(p.editId) : null;
  c.lines.forEach(l => { if (availStock(l.itemId, l.size) < l.qty + num(l.free)) throw new Error(`${l.name} (${lineLbl(l, l.it.id ? l.it : null)}) stock is insufficient`); });
  if (p.payMode === 'Multi' && c.change > num(p.pay.cash)) throw new Error('Extra money can only be returned from the cash received — reduce the PhonePe / Card amount');
  const cust = S.customers.find(x => x.id === p.cust);
  if (c.pay.due > 0 && !cust) throw new Error('Select a saved customer for due (বাকি) bills');
  const t = p.date || today(), no = p.memo.trim() || old?.no || nextNo(t);
  if (S.sales.some(s => s.id !== p.editId && String(s.no).toLowerCase() === no.toLowerCase())) throw new Error('Memo No ' + no + ' is already used — enter a different number');
  const clock = new Date().toTimeString().slice(0, 8), ts = old && old.date === t ? old.ts : t === today() ? Date.now() : new Date(t + 'T' + clock).getTime();
  const lines = c.lines.map(l => ({ itemId: l.itemId, name: l.name || l.it.name, size: l.size, vlabel: lineLbl(l, l.it.id ? l.it : null), qty: l.qty, free: num(l.free), price: num(l.price), mrp: num(l.mrp), disc: l.disc, net: Math.round(l.net * c.ratio * 100) / 100, gst: num(l.it.gst), hsn: l.it.hsn || '', unit: l.it.unit || '', cost: old?.lines.find(o => o.itemId === l.itemId && o.size === l.size)?.cost ?? costOf(l.it, l.size) }));
  const cost = sum(lines, l => l.cost * (l.qty + num(l.free))), multi = p.payMode === 'Multi', given = multi ? c.paid : num(p.tendered), change = multi ? c.change : (given > 0 && c.pay.cash > 0 ? Math.max(0, given - c.pay.cash) : 0);
  const usedPm = ['cash', 'upi', 'card'].filter(k => num(p.pay[k]) > 0), pmLabel = multi ? (usedPm.length > 1 ? 'Split' : usedPm.length ? { cash: 'Cash', upi: 'UPI', card: 'Card' }[usedPm[0]] : 'Due') : p.payMode;
  const sale = { no, date: t, ts, customerId: cust?.id || '', customerName: cust?.name || 'Walk-in', customerPhone: cust?.phone || p.waPhone || '', customerPin: cust?.pin || '', customerGstin: cust?.gstin || '', prevDue: cust ? Math.max(0, num(cust.due) - (old && old.customerId === cust.id ? num(old.payments?.due) : 0)) : 0, lines, subtotal: c.sub, billDisc: c.bd, exchAdj: c.exch, charges: (p.charges || []).map(x => ({ name: x.name, amt: num(x.amt) })), extra: c.ex, total: c.total, tax: Math.round(c.tax * 100) / 100, payments: c.pay, payMode: pmLabel, tendered: given, change, cost, profit: Math.round((c.total - c.tax - cost) * 100) / 100, source: p.linkedOrder ? 'online' : 'pos', ...(p.linkedOrder ? { orderId: p.linkedOrder, deliveryBoyId: S.orders.find(x => x.id === p.linkedOrder)?.assignedDeliveryBoyId || '' } : {}), by: old?.by || S.user.name, ...(old ? { editedAt: Date.now(), editedBy: S.user.name } : {}) };
  const b = writeBatch(db), sref = old ? sdoc('sales', old.id) : doc(scol('sales'));
  b.set(sref, sale);
  const delta = {}, move = (id, size, q) => { const k = id + '|' + size; delta[k] = num(delta[k]) + q; };
  (old?.lines || []).forEach(l => move(l.itemId, l.size, num(l.qty) + num(l.free)));
  c.lines.forEach(l => move(l.itemId, l.size, -(l.qty + num(l.free))));
  Object.entries(delta).forEach(([k, q]) => { const [id, size] = k.split('|'), it = S.items.find(x => x.id === id); if (it && q) stockOp(b, it, size, q); });
  const due = {}; if (num(old?.payments?.due) && S.customers.some(x => x.id === old.customerId)) due[old.customerId] = -num(old.payments.due);
  if (c.pay.due > 0) due[cust.id] = num(due[cust.id]) + c.pay.due;
  Object.entries(due).forEach(([id, d]) => { if (d) b.update(sdoc('customers', id), { due: increment(d) }); });
  if (p.linkedOrder) b.update(sdoc('online_orders', p.linkedOrder), { finalized: true, saleId: sref.id, needsFinalize: false, billedInPos: true, updatedAt: Date.now() });   // this order's stock & accounts are now handled by the POS bill
  await b.commit();
  if (old) await forgetReceipt(old.id);
  const at = S.sales.findIndex(x => x.id === sref.id), saved = { id: sref.id, ...sale };
  if (at >= 0) S.sales[at] = saved; else S.sales.push(saved);
  A.posClear();
  LAST.sale = { id: sref.id, ...sale };
  A.invPreview(sref.id, paperSize(), true);                          // preview first — never closes straight away
  if (PS.autoPrint) setTimeout(() => { if ($('#modal')) A.printSale(sref.id, paperSize()); }, 500);
});

/* ---- invoice (58mm / 80mm thermal, A4, A5) — follows the Display tick marks ---- */
/* QR on the invoice: UPI pay-link with the bill amount when the store has a UPI ID, otherwise a plain text QR that shows store / bill no / amount */
function billQR(s, opts) {
  try {
    if (!qrOn()) return null;                                       // Print UPI QR switch is OFF → no QR block in preview or print
    if (typeof qrcode === 'undefined') return qrFallback(s);        // QR library not loaded → shop's uploaded QR image
    const st = S.settings, due = num(s.payments?.due) + (prevOn(s) ? num(s.prevDue) : 0), amt = due > 0 ? due : num(s.total), upi = String(st.upiId || '').trim(), quick = !!(opts && opts.quick) && !(due > 0);   // quick = paid bill → open-amount QR
    if (!upi && qrUploaded()) return qrFallback(s);                 // no UPI ID but an uploaded QR image → print that
    const text = upi ? `upi://pay?pa=${encodeURIComponent(upi)}&pn=${encodeURIComponent(st.storeName || '')}${quick ? '' : '&am=' + amt.toFixed(2)}&cu=INR&tn=${encodeURIComponent('Bill ' + s.no)}` : `${st.storeName}\nBill: ${s.no}${quick ? '' : '\nAmount: Rs. ' + amt.toFixed(2)}`;
    const q = qrcode(0, 'M'); q.addData(text); q.make(); const n = q.getModuleCount(); let d = '';
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c)) d += `M${c} ${r}h1v1h-1z`;
    return { n: n, png: qrPngImg(q, n), img: `<img alt="QR" style="display:block;width:100%" src="${q.createDataURL(6, 12)}">`, svg: `<svg xmlns="http://www.w3.org/2000/svg" style="display:block;width:100%;height:auto" viewBox="-2 -2 ${n + 4} ${n + 4}" shape-rendering="crispEdges"><rect x="-2" y="-2" width="${n + 4}" height="${n + 4}" fill="#fff"/><path d="${d}" fill="#000"/></svg>`, label: upi ? (due > 0 ? 'Scan to pay due ' : 'Scan to pay ') + money(amt) + ' (UPI)' : 'Scan to see bill amount ' + money(amt) };
  } catch (e) { console.error(e); return qrFallback(s); }
}
const qrBlock = (s, th) => { const q = billQR(s); return q ? `<div style="text-align:center;margin:6px 0"><div style="width:${th ? 100 : 120}px;margin:0 auto">${q.svg}</div><div style="font-size:${th ? 10 : 12}px">${esc(q.label)}</div></div>` : ''; };
/* Thermal receipts are plain fixed-width text: columns are made with real spaces, so they stay apart even on a
   "Generic / Text Only" printer driver, and only printer-safe characters are used (Rs. instead of the rupee sign). */
const plain = t => String(t ?? '').replace(/₹\s*/g, 'Rs. ').replace(/[—–−]/g, '-').replace(/×/g, 'x').replace(/•/g, '|').replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/[\u00a0\u202f\u2009]/g, ' ').replace(/\s+/g, ' ').trim();
const rs = n => 'Rs. ' + num(n).toLocaleString('en-IN', { maximumFractionDigits: 2 });
const rdate = ts => { const d = new Date(ts); return `${pad(d.getDate())} ${['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][d.getMonth()]} ${d.getFullYear()}, ${d.getHours() % 12 || 12}:${pad(d.getMinutes())} ${d.getHours() < 12 ? 'am' : 'pm'}`; };
const nameAl = () => { const a = String(PS.nameAlign || 'center').toLowerCase().trim(); return /^(left|start)$/.test(a) ? 'left' : /^(right|end)$/.test(a) ? 'right' : 'center'; };
const prevOn = s => S.settings.prevDueOn !== false && s.prevDue !== undefined && s.prevDue !== null && s.prevDue !== '' && Number.isFinite(Number(s.prevDue));   // true for every bill that has a saved snapshot (even 0.00); old bills without one keep the old layout
function thermalHTML(s, p) {
  if (p === '58') return thermalTplHTML(s);                             // 58 mm uses the framed, template-based slip; 80 mm keeps the layout below
  const narrow = p === '58', C = narrow ? 26 : 42, st = S.settings, V = VIEW, T = billTot(s), out = [];   // 58 mm: 26 big characters per line (was 32 tiny ones) — the printable width of a POS-58 head is 48 mm
  const rs = n => 'Rs. ' + num(n).toFixed(2);                      // thermal slip: every amount shows exactly 2 decimals
  const add = (t, cls = '') => out.push(`<div${cls ? ` class="${cls}"` : ''}>${esc(t) || ' '}</div>`);
  const wrap = t => { const res = []; let cur = ''; plain(t).split(' ').forEach(w => { while (w.length > C) { if (cur) { res.push(cur); cur = ''; } res.push(w.slice(0, C)); w = w.slice(C); } if (!w) return; if (!cur) cur = w; else if (cur.length + 1 + w.length <= C) cur += ' ' + w; else { res.push(cur); cur = w; } }); if (cur) res.push(cur); return res; };
  const left = (t, cls) => wrap(t).forEach(x => add(x, cls));
  const mid = (t, cls) => wrap(t).forEach(x => add(' '.repeat(Math.floor((C - x.length) / 2)) + x, cls));
  const row = (a, b, cls) => { a = plain(a); b = plain(b); if (a.length + b.length + 1 <= C) add(a + ' '.repeat(C - a.length - b.length) + b, cls); else { left(a, cls); add(b.padStart(C), cls); } };
  const line = ch => add((ch || '-').repeat(C));
  const W = C === 32 ? [8, 5, 9, 10] : [14, 6, 10, 12];             // item indent, qty, rate, amount
  const cols = (a, q, r, m, cls) => { const t = a.padEnd(W[0]).slice(0, W[0]) + [[q, W[1]], [r, W[2]], [m, W[3]]].map(([v, w]) => ' ' + String(v).padStart(w - 1)).join(''); add(t, cls); };
  const n2 = v => num(v).toFixed(2), net = l => Math.max(0, num(l.price) * l.qty - num(l.disc));
  out.push('<div class="receipt-header">');                           // header lives in its own block: store name, address, phone — never touched by the QR / footer code
  if (invName()) out.push(`<div class="rcpt-name" style="white-space:normal;word-break:break-word;display:block;width:100%;box-sizing:border-box;font-weight:800;font-size:${num(PS.nameSize) || 130}%;text-align:${nameAl()}">${esc(invName())}</div>`); [...hdrLines(), st.address, st.phone && 'Ph: ' + st.phone, st.gstin && 'GSTIN: ' + st.gstin].filter(x => x && !/thank\s*you/i.test(x)).forEach(x => mid(x));
  out.push('</div>');
  line(); left('Bill No: ' + s.no, 'b'); left('Date: ' + rdate(s.ts)); left('Customer: ' + (s.customerName || 'Walk-in') + (s.customerPhone ? ' (' + s.customerPhone + ')' : '')); if (s.customerPin) left('PIN: ' + s.customerPin);
  line(); if (narrow) row('Item / Qty x Rate', 'Amount', 'b'); else cols('Item', 'Qty', 'Rate', 'Amount', 'b'); line();
  s.lines.forEach((l, i) => {
    left(`${i + 1}. ${l.name} (${lineLbl(l, itemOf(l))})`, 'b');
    if (narrow) row(l.qty + ' x ' + n2(l.price), n2(net(l))); else cols('', l.qty, n2(l.price), n2(net(l)));   // 58 mm: name on its own line(s), then  qty x rate ........ amount
    const extra = [V.mrp && num(l.mrp) ? 'MRP ' + n2(l.mrp) : '', V.disc && num(l.disc) ? 'Disc ' + n2(l.disc) : '', num(l.free) ? '+' + l.free + ' free' : ''].filter(Boolean).join(' | ');
    if (extra) left(extra);
  });
  line(); row('Total Quantity', `${T.qty} pcs${T.free ? ' + ' + T.free + ' free' : ''}`); row('Total MRP', rs(T.mrp));
  if (num(s.billDisc)) row('Invoice Discount', '- ' + rs(s.billDisc)); if (num(s.exchAdj)) row('Exchange / Return adj.', '- ' + rs(s.exchAdj)); if (num(s.delivery)) row('Delivery', rs(s.delivery));
  (s.charges || []).forEach(x => row(x.name, rs(x.amt))); row('Total Discount', rs(T.saved), 'b');
  line('='); row('FINAL PRICE', rs(s.total), 'b'); line('='); if (num(s.tax)) { row('GST included', rs(s.tax)); gstSplit(s).forEach(([a, b]) => row('  ' + a, rs(b))); }
  const pay = s.payments || {}, chg = num(s.change), paid = num(pay.cash) + num(pay.upi) + num(pay.card), due = num(pay.due), pdOn = prevOn(s), pd = pdOn ? r2(num(s.prevDue)) : 0, netDue = r2(pd + due);
  if (num(pay.cash)) row('Cash', rs(pay.cash)); if (num(pay.upi)) row('PhonePe / UPI', rs(pay.upi)); if (num(pay.card)) row('Card', rs(pay.card));
  if (chg > 0) { row('Amount Received', rs(paid + chg)); row('Change Returned', rs(chg)); }
  if (pdOn) {                                                                                        // snapshot taken when the bill was saved → an old memo never changes when the customer pays later
    line(); row('Previous Due', rs(pd), pd > 0 ? 'b' : ''); row('Current Bill', rs(s.total)); row('Total Payable', rs(r2(pd + num(s.total))), 'b');
    row('Paid Amount', rs(paid), 'b'); row(narrow ? 'Net Due' : 'Net Due / Balance', rs(netDue), 'b');
  } else { row('Total Paid', rs(paid), 'b'); row('Due / Balance', rs(due), due > 0 ? 'b' : ''); }
  if (T.saved > 0) { line('*'); mid('YOU SAVED ' + rs(T.saved), 'b'); line('*'); }
  if (bankLines().length) { line(); mid('BANK DETAILS', 'b'); bankLines().forEach(x => left(x)); }
  line(); out.push('<div class="inv-foot">');
  const fl = footLines(), q = billQR(s, { quick: true });
  fl.filter(x => !x.tail).forEach(x => mid(x.text));                                               // exchange policy / notes
  if (q) {                                                                                         // QR sits right above "Thank you" — printed for paid AND unpaid bills
    const cap = (String(st.upiId || '').trim() || qrUploaded()) ? (netDue > 0 ? 'Scan to pay Rs. ' + netDue.toFixed(2) + ' (UPI)' : 'UPI / Quick Pay QR') : q.label;
    const qmm = q.n ? +(Math.max(5, Math.min(10, Math.floor((narrow ? 38 : 44) / ((q.n + 4) * 0.125)))) * (q.n + 4) * 0.125).toFixed(2) : 34;   // whole-dot module size (203 dpi head: 1 dot = 0.125 mm)
    out.push('<div class="receipt-qr">');
    out.push(`<div class="qr" style="width:${qmm}mm;margin:2mm auto;padding:4px;border:1px solid #333;background:#fff;box-sizing:content-box;image-rendering:pixelated;filter:contrast(150%)">${q.png || q.svg}</div>`); mid(cap, 'b');
    out.push('</div>');
  }
  fl.filter(x => x.tail).forEach(x => mid(x.text, x.bold ? 'b' : ''));                              // thank-you line is always last
  out.push('</div>');
  return `<div class="rcpt-sheet"><div class="inv rcpt rcpt-${p} receipt">${out.join('')}</div><div class="rcpt-feed"></div></div>`;
}
function invoiceHTML(s, fmt) {
  if (['58', '80'].includes(normPaper(fmt))) return thermalHTML(s, normPaper(fmt));
  const p = normPaper(fmt), th = p === '58' || p === '80', st = S.settings, V = VIEW, T = billTot(s);
  const FF = '"Segoe UI","Noto Sans","Noto Sans Bengali",Arial,Helvetica,sans-serif';            // fonts that have the ₹ sign (Courier New does not → "?")
  const W = { '58': '54mm', '80': '72mm', a5: '132mm', a4: '190mm' }[p] || '190mm', FS = { '58': 10, '80': 11.5, a5: 12, a4: 13 }[p] || 13;
  const cls = p === '58' ? 'inv-t58' : p === '80' ? 'inv-thermal' : p === 'a5' ? 'inv-a5' : 'inv-a4';
  const n2 = v => num(v).toFixed(2), net = l => Math.max(0, num(l.price) * l.qty - num(l.disc)), lbl = l => esc(lineLbl(l, itemOf(l))), free = l => num(l.free) ? ` +${l.free} free` : '';
  const row = (a, b, x = '') => `<div style="display:flex;justify-content:space-between;gap:8px;${x}"><span>${a}</span><span style="text-align:right;white-space:nowrap">${b}</span></div>`;
  const hr = `<div style="border-top:${th ? '1px dashed' : '1px solid'} #000;margin:${th ? 5 : 8}px 0"></div>`;
  const img = l => { if (th || !V.img) return ''; const src = l.photo || itemOf(l)?.photo; return src ? `<img src="${esc(src)}" style="width:30px;height:30px;object-fit:cover;vertical-align:middle;margin-right:4px">` : ''; };
  let items;
  if (p === '58') items = s.lines.map((l, i) => `<div style="margin:4px 0;word-break:break-word"><div style="font-weight:700">${i + 1}. ${esc(l.name)}</div><div style="font-size:${FS - 1}px">${lbl(l)}${V.mrp && num(l.mrp) ? ' | MRP ' + n2(l.mrp) : ''}</div>${row(`${l.qty}${free(l)} x ${n2(l.price)}${V.disc && num(l.disc) ? ' - ' + n2(l.disc) : ''}`, `<b>${n2(net(l))}</b>`)}</div>`).join('');
  else if (p === '80') items = `<table style="width:100%;table-layout:fixed;border-collapse:collapse"><colgroup><col style="width:42%"><col style="width:13%"><col style="width:20%"><col style="width:25%"></colgroup><thead><tr style="border-bottom:1px solid #000"><th>Item</th><th class="c">Qty</th><th class="r">Rate</th><th class="r">Amount</th></tr></thead><tbody>${s.lines.map(l => { const sub = [V.mrp && num(l.mrp) ? 'MRP ' + n2(l.mrp) : '', V.disc && num(l.disc) ? 'Disc ' + n2(l.disc) : ''].filter(Boolean).join(' | ');
    return `<tr><td style="word-break:break-word"><b>${esc(l.name)}</b><br><span style="font-size:${FS - 1.5}px">${lbl(l)}</span></td><td class="c">${l.qty}${num(l.free) ? '<br><span style="font-size:' + (FS - 2) + 'px">+' + l.free + ' free</span>' : ''}</td><td class="r">${n2(l.price)}</td><td class="r"><b>${n2(net(l))}</b></td></tr>${sub ? `<tr><td colspan="4" style="font-size:${FS - 1.5}px;border-bottom:1px dotted #888;padding-bottom:3px">${sub}</td></tr>` : ''}`; }).join('')}</tbody></table>`;
  else items = `<table style="width:100%;border-collapse:collapse"><thead><tr><th style="width:5%">#</th><th>Item / Description</th><th class="c">Qty</th>${V.mrp ? '<th class="r">MRP</th>' : ''}${V.sell ? '<th class="r">Rate</th>' : ''}${V.disc ? '<th class="r">Discount</th>' : ''}<th class="r">Amount</th></tr></thead><tbody>${s.lines.map((l, i) => `<tr><td>${i + 1}</td><td style="word-break:break-word">${img(l)}<b>${esc(l.name)}</b><br><span style="font-size:${FS - 1.5}px">${lbl(l)}${l.hsn ? ' • HSN ' + esc(l.hsn) : ''}</span></td><td class="c">${l.qty}${num(l.free) ? '<br><span style="font-size:' + (FS - 2) + 'px">+' + l.free + ' free</span>' : ''}</td>${V.mrp ? `<td class="r">${num(l.mrp) ? n2(l.mrp) : '-'}</td>` : ''}${V.sell ? `<td class="r">${n2(l.price)}</td>` : ''}${V.disc ? `<td class="r">${num(l.disc) ? n2(l.disc) : '-'}</td>` : ''}<td class="r"><b>${n2(net(l))}</b></td></tr>`).join('')}</tbody></table>`;
  const head = `<div style="text-align:center;padding-top:1mm"><div style="font-size:${(th ? FS + 3 : 22) * (num(PS.nameSize) || 100) / 100}px;text-align:${nameAl()};display:block;width:100%;font-weight:700;line-height:1.2">${esc(invName())}</div>${hdrLines().map(x => `<div>${esc(x)}</div>`).join('')}${st.address ? `<div>${esc(st.address)}</div>` : ''}${st.phone ? `<div>Ph: ${esc(st.phone)}</div>` : ''}${st.gstin ? `<div>GSTIN: ${esc(st.gstin)}</div>` : ''}</div>`;
  const cust = `${esc(s.customerName || 'Walk-in')}${s.customerPhone ? ' (' + esc(s.customerPhone) + ')' : ''}`;
  const info = th ? `<div>Bill No: <b>${esc(s.no)}</b></div><div>Date: ${fdt(s.ts)}</div><div style="word-break:break-word">Customer: ${cust}</div>${s.customerPin ? `<div>PIN: ${esc(s.customerPin)}</div>` : ''}`
    : `<div style="display:flex;justify-content:space-between;gap:12px"><div>Bill No: <b>${esc(s.no)}</b><br>Date &amp; Time: ${fdt(s.ts)}</div><div style="text-align:right">Customer: <b>${cust}</b>${s.customerPin ? '<br>PIN: ' + esc(s.customerPin) : ''}</div></div>`;
  const pay = s.payments || {}, chg = num(s.change), paidTot = num(pay.cash) + num(pay.upi) + num(pay.card), due = num(pay.due);
  const summary = [row('Total Quantity', `${T.qty} pcs${T.free ? ' + ' + T.free + ' free' : ''}`), row('Total MRP', money(T.mrp)), num(s.billDisc) ? row('Invoice Discount', '- ' + money(s.billDisc)) : '', num(s.exchAdj) ? row('Exchange / Return adj.', '- ' + money(s.exchAdj)) : '', num(s.delivery) ? row('Delivery', money(s.delivery)) : '', ...(s.charges || []).map(x => row(esc(x.name), money(x.amt))), row('Total Discount', money(T.saved), 'font-weight:700')].join('');
  const final = `<div style="display:flex;justify-content:space-between;align-items:center;border-top:2px solid #000;border-bottom:2px solid #000;padding:4px 0;margin:6px 0;font-size:${th ? FS + 3 : 18}px;font-weight:800"><span>FINAL PRICE</span><span>${money(s.total)}</span></div>${num(s.tax) ? row('GST included', money(s.tax), `font-size:${FS - 1}px`) + gstSplit(s).map(([a, b]) => row(a, money(b), `font-size:${FS - 1.5}px;opacity:.8`)).join('') : ''}`;
  const payBlock = [num(pay.cash) ? row('Cash', money(pay.cash)) : '', num(pay.upi) ? row('PhonePe / UPI', money(pay.upi)) : '', num(pay.card) ? row('Card', money(pay.card)) : '', chg > 0 ? row('Amount Received', money(paidTot + chg)) + row('Change Returned', money(chg)) : '', ...(prevOn(s) ? [hr, row('Previous Due (আগের বকেয়া)', money(r2(num(s.prevDue))), num(s.prevDue) > 0 ? 'color:#b91c1c;font-weight:700' : ''), row('Current Bill', money(s.total)), row('Total Payable', money(r2(num(s.prevDue) + num(s.total))), 'font-weight:800'), row('Paid Amount', money(paidTot), 'font-weight:700'), row('Net Due / Balance (নতুন বকেয়া)', money(r2(num(s.prevDue) + due)), 'font-weight:800')] : [row('Total Paid', money(paidTot), 'font-weight:700'), row('Due / Balance', money(due), due > 0 ? 'font-weight:800' : '')])].join('');
  const saved = T.saved > 0 ? `<div style="border:2px solid #000;padding:3px 2px;text-align:center;font-size:${th ? FS + 2 : 16}px;margin:6px 0;font-weight:800">YOU SAVED ${money(T.saved)}</div>` : '';
  const fl = footLines(), foot = `<div class="inv-foot" style="text-align:center;font-size:${FS - 1}px;page-break-inside:avoid;break-inside:avoid">${fl.filter(x => !x.tail).map(x => esc(x.text)).join('<br>')}${fl.filter(x => x.tail).map(x => `<div style="margin-top:4px;font-weight:700">${esc(x.text)}</div>`).join('')}</div>`;
  return `<div class="inv inv-bill ${cls}" style="width:${W};font:${FS}px/1.4 ${FF};color:#000">${head}${hr}${info}${hr}${items}${hr}${summary}${final}${hr}${payBlock}${saved}${qrBlock(s, th)}${bankBlock(th, FS)}${hr}${foot}</div>`;
}

A.printSale = (id, fmt) => { const s = getSale(id); if (!s) return toast('Bill not found yet, try again', 'err'); const f = fmt || paperSize(); printHTML(invoiceHTML(s, f), f); };
const IPV = {};
A.invPreview = (id, fmt, fresh) => {
  const s = getSale(id); if (!s) return toast('Bill not found yet, try again', 'err'); const f = fmt || paperSize();
  const phEl = document.getElementById('ip_ph'), keepPh = phEl ? phEl.value : null; Object.assign(IPV, { id, fresh: fresh ? 1 : 0 });
  const isDef = normPaper(paperSize()) === normPaper(f);
  modal((fresh ? '✅ Bill Saved — ' : 'Invoice Preview — ') + esc(s.no), `${fresh ? `<div class="text-center mb-3"><div class="text-3xl font-bold text-indigo-700">${money(s.total)}</div>${num(s.change) > 0 ? `<div class="text-lg font-bold text-emerald-700">Return change to customer: ${money(s.change)}</div>` : ''}</div>` : ''}
  <div class="flex flex-wrap gap-2 mb-3 items-center"><select id="ip_f" class="border rounded-lg px-2 py-2 text-sm" onchange="A.invPreview('${id}',this.value,${fresh ? 1 : 0})">${paperOpts(f)}</select><button class="${BP}" onclick="A.printSale('${id}',val('ip_f'))">🖨 Print</button>${isDef ? '<span class="chip bg-emerald-100 text-emerald-700">✔ Default size</span>' : `<button class="${BG}" onclick="A.setDefaultPaper(val('ip_f'))">⭐ Set as Default</button>`}<button class="${BG}" onclick="A.closeModal()">${fresh ? 'New Bill' : 'Close'}</button>${gwBtnHTML(id)}${qrSwitchHTML()}</div>
  <div class="flex flex-wrap gap-2 mb-3 items-end"><div class="flex-1 min-w-[170px]"><label class="${LBL}">WhatsApp number</label><input id="ip_ph" type="tel" class="${IN}" placeholder="10-digit mobile number" value="${esc(keepPh ?? s.customerPhone ?? '')}"></div><button class="${BGR}" onclick="A.invWa('${id}')">💬 Send on WhatsApp</button></div>
  <div class="bg-slate-100 p-3 rounded-lg overflow-auto max-h-[58vh]">${thermalNote(f)}<div id="ipPrevBox" class="bg-white mx-auto shadow" style="width:fit-content;padding:8px">${invoiceHTML(s, f)}</div></div>`, true);
};
const rbRows = q => {
  q = String(q || '').toLowerCase().trim();
  const l = S.sales.filter(s => !q || [s.no, s.customerName, s.customerPhone].join(' ').toLowerCase().includes(q)).sort((a, b) => b.ts - a.ts).slice(0, 40);
  return l.map(s => `<tr><td>${esc(s.no)}<div class="text-xs text-slate-400">${fdt(s.ts)}</div></td><td>${esc(s.customerName)}</td><td>${money(s.total)}</td><td class="whitespace-nowrap"><button class="${BG}" onclick="A.printSale('${s.id}')">🖨 Print</button> <button class="${BG}" onclick="A.invPreview('${s.id}')">👁 Preview</button> <button class="${BG}" onclick="A.printSale('${s.id}','a4')">A4</button></td></tr>`).join('') || '<tr><td colspan="4" class="text-center text-slate-400 py-6">No bills found</td></tr>';
};
A.recentBills = () => modal('Recent Bills — Invoice Print', `<input class="${IN} mb-3" placeholder="Search bill no / customer / phone" oninput="document.getElementById('rbBody').innerHTML=A.rbRows(this.value)"><div class="scroll-x"><table class="tbl"><thead><tr><th>Bill</th><th>Customer</th><th>Total</th><th></th></tr></thead><tbody id="rbBody">${rbRows('')}</tbody></table></div>`, true);
A.rbRows = rbRows;

/* ---- customers ---- */
A.custForm = fromPos => {
  modal(fromPos ? '+ Quick Add Customer' : 'New Customer', `<form onsubmit="event.preventDefault();A.custSave(${fromPos ? 1 : 0})"><div class="space-y-3"><div><label class="${LBL}">Name *</label><input id="cu_n" class="${IN}" autocomplete="off"></div><div><label class="${LBL}">Phone ${fromPos ? '*' : ''}</label><input id="cu_p" type="tel" class="${IN}"></div>
    <div class="grid grid-cols-3 gap-3"><div class="col-span-2"><label class="${LBL}">Address</label><input id="cu_a" class="${IN}"></div><div><label class="${LBL}">Pin Code</label><input id="cu_pin" inputmode="numeric" maxlength="6" class="${IN}"></div></div><div><label class="${LBL}">Customer GSTIN (only for B2B / business customers)</label><input id="cu_g" maxlength="15" class="${IN}" placeholder="optional" style="text-transform:uppercase"></div></div>
    <div class="flex justify-end gap-2 mt-4"><button type="button" class="${BG}" onclick="A.closeModal()">Cancel</button><button class="${BP}">${fromPos ? 'Save &amp; Select' : 'Save'}</button></div></form>`);
  setTimeout(() => { const e = $('#cu_n'); if (e) e.focus(); }, 60);
};
A.custSave = fromPos => run(async () => {
  const name = val('cu_n').trim(), phone = val('cu_p').trim(), pin = val('cu_pin').trim();
  if (!name) throw new Error('Name required'); if (fromPos && !phone) throw new Error('Phone number required'); if (pin && !/^\d{6}$/.test(pin)) throw new Error('Pin code must be 6 digits');
  const ex = phone ? S.customers.find(x => x.phone && x.phone === phone) : null; let id;
  if (ex) { id = ex.id; toast('A customer with this phone already exists — selected', 'info'); }
  else { const d = { name, phone, address: val('cu_a').trim(), pin, gstin: val('cu_g').trim().toUpperCase(), due: 0, createdAt: Date.now() }; id = (await addDoc(scol('customers'), d)).id; S.customers.push({ id, ...d }); toast('Customer added'); }
  if (fromPos) S.pos.cust = id;
  closeModal(); if (fromPos && $('#posCart')) posRender();
});

/* ---- Sales Return / Exchange ---- */
A.retForm = () => modal('Sales Return / Exchange', `<div class="flex gap-2"><input id="rt_no" class="${IN}" placeholder="Invoice no. e.g. INV261213-001"><button class="${BP}" onclick="A.retFind()">Find</button></div><div id="retBody" class="mt-4"></div>`, true);
const returnedQty = (saleId, itemId, size) => sum(S.returns.filter(r => r.saleId === saleId), r => sum(r.lines.filter(l => l.itemId === itemId && l.size === size), l => l.qty));
A.retFind = () => {
  const no = val('rt_no').trim().toLowerCase(), s = S.sales.find(x => (x.no || '').toLowerCase() === no);
  if (!s) return $('#retBody').innerHTML = '<div class="text-red-600">Invoice not found</div>';
  $('#retBody').innerHTML = `<div class="font-semibold mb-2">${esc(s.no)} — ${esc(s.customerName)} — ${money(s.total)}</div><table class="tbl"><thead><tr><th>Item</th><th>Sold</th><th>Returnable</th><th>Return qty</th></tr></thead><tbody>${s.lines.map((l, i) => { const rem = l.qty - returnedQty(s.id, l.itemId, l.size); return `<tr><td>${esc(l.name)} (${esc(lineLbl(l, itemOf(l)))})</td><td>${l.qty}</td><td>${rem}</td><td><input id="rq_${i}" type="number" min="0" max="${rem}" value="0" class="${IN} w-20" ${rem <= 0 ? 'disabled' : ''}></td></tr>`; }).join('')}</tbody></table>
  <div class="grid grid-cols-2 gap-3 mt-3"><div><label class="${LBL}">Refund / Settlement Mode</label><select id="rt_m" class="${IN}"><option>Cash</option><option>UPI</option><option>Adjust Due</option><option>Exchange Credit</option></select></div><div><label class="${LBL}">Note</label><input id="rt_note" class="${IN}"></div></div>
  <p class="text-xs text-slate-500 mt-1">For exchange: choose "Exchange Credit" — after processing you can apply the credit to a new bill with one click (shown in the POS "Exchange / Cash Return" box).</p>
  <div class="text-right mt-3"><button class="${BP}" onclick="A.retSave('${s.id}')">Process Return</button></div>`;
};
A.retSave = sid => run(async () => {
  if (!can('canCreateBill')) throw new Error('No permission');
  const s = S.sales.find(x => x.id === sid), lines = []; let refund = 0, costBack = 0, taxPart = 0;
  s.lines.forEach((l, i) => { const q = Math.floor(num(val('rq_' + i))); if (q <= 0) return; const rem = l.qty - returnedQty(sid, l.itemId, l.size); if (q > rem) throw new Error('Return qty exceeds sold qty for ' + l.name); const amt = num(l.net) / l.qty * q; refund += amt; costBack += num(l.cost) * q; taxPart += amt * num(l.gst) / (100 + num(l.gst)); lines.push({ itemId: l.itemId, name: l.name, size: l.size, vlabel: l.vlabel || '', qty: q }); });
  if (!lines.length) throw new Error('Enter return quantity');
  refund = Math.round(refund); const mode = val('rt_m');
  if (mode === 'Adjust Due' && !s.customerId) throw new Error('Bill has no saved customer to adjust due');
  const b = writeBatch(db);
  b.set(doc(scol('returns')), { saleId: sid, saleNo: s.no, customerName: s.customerName, lines, refund, mode, note: val('rt_note'), profit: -Math.round((refund - taxPart - costBack) * 100) / 100, date: today(), ts: Date.now(), by: S.user.name });
  lines.forEach(l => { const it = S.items.find(x => x.id === l.itemId); if (it) stockOp(b, it, l.size, l.qty); });
  if (mode === 'Adjust Due') b.update(sdoc('customers', s.customerId), { due: increment(-refund) });
  await b.commit();
  if (mode === 'Exchange Credit') modal('↩ Return processed', `<div class="text-center space-y-3"><div class="text-lg">Exchange credit available</div><div class="text-3xl font-bold text-emerald-700">${money(refund)}</div><div class="flex flex-wrap gap-2 justify-center"><button class="${BGR}" onclick="A.posApplyCredit(${refund})">Apply to current POS bill</button><button class="${BG}" onclick="A.closeModal()">Close</button></div></div>`);
  else { closeModal(); toast('Return processed. Refund ' + money(refund)); }
});

/* ---- Print Settings (saved in localStorage) ---- */
function printSettingsHTML() {
  const B = PS, f = B.bcFields;
  return `<div class="grid md:grid-cols-2 gap-3">
    <div><label class="${LBL}">Invoice Paper Size</label><select id="ps_paper" class="${IN}">${paperOpts(paperSize())}</select></div>
    <div class="flex items-end"><label class="flex items-center gap-2 text-sm font-semibold"><input id="ps_auto" type="checkbox" ${B.autoPrint ? 'checked' : ''}> Auto Print after saving a bill <span class="font-normal text-slate-500">(off = open preview first)</span></label></div>
    <div><label class="${LBL}">Invoice Header Note (under store name)</label><input id="ps_head" class="${IN}" value="${esc(B.header)}" placeholder="e.g. Quality clothes at fair price"></div>
    <div><label class="${LBL}">Invoice Footer Note</label><input id="ps_foot" class="${IN}" value="${esc(B.footer)}" placeholder="Thank You! Visit Again"></div>
    <div><label class="${LBL}">Default Barcode Print Mode</label><select id="ps_bmode" class="${IN}"><option value="die" ${B.bcMode === 'die' ? 'selected' : ''}>Die-Cut Sticker</option><option value="a4" ${B.bcMode === 'a4' ? 'selected' : ''}>A4 Sticker Sheet</option></select></div>
    <div><label class="${LBL}">Default Barcode Template Size</label><select id="ps_bsize" class="${IN}">${Object.entries(BC_SIZES).map(([k, s]) => `<option value="${k}" ${B.bcSize === k ? 'selected' : ''}>${s.label}</option>`).join('')}</select></div>
    <div class="md:col-span-2">${qrSwitchHTML()} <span class="text-xs text-slate-500 ml-1">controls the UPI QR block on the invoice preview and the printout</span></div>
    <div class="md:col-span-2"><label class="${LBL}">Default label tick marks</label><div class="flex flex-wrap gap-4 text-sm">${BC_FIELDS.map(([k, l]) => `<label class="flex items-center gap-2"><input id="ps_f_${k}" type="checkbox" ${f[k] ? 'checked' : ''}> ${l}</label>`).join('')}</div></div></div>
    <div class="flex flex-wrap gap-2 mt-4 justify-end"><button class="${BG}" onclick="A.psTest(0)">👁 Preview Invoice</button><button class="${BG}" onclick="A.psTest(1)">🖨 Test Print</button><button class="${BG}" onclick="A.closeModal();A.bcOpen([])">🏷 Barcode Print</button><button class="${BP}" onclick="A.psSave()">Save Print Settings</button></div>
    <p class="text-xs text-slate-500 mt-2">Saved on this device (browser localStorage) and kept after refresh. The sidebar, buttons and panels are hidden automatically while printing — only the invoice / barcode labels are printed.</p>`;
}
const printSettingsCard = () => card(`<div class="font-semibold mb-3">🖨 Print Settings</div>${printSettingsHTML()}`, 'mb-4');
A.printSettings = () => modal('🖨 Print Settings', printSettingsHTML(), true);
A.psSave = silent => {
  PS = { ...PS, paper: val('ps_paper'), autoPrint: chk('ps_auto'), header: val('ps_head').trim(), footer: val('ps_foot').trim(), bcMode: val('ps_bmode'), bcSize: val('ps_bsize'), bcFields: Object.fromEntries(BC_FIELDS.map(([k]) => [k, chk('ps_f_' + k)])) };
  LS.set('printSettings', PS); bcApplyDefaults(); if (silent !== true) toast('Print settings saved');
};
const demoSale = () => ({ no: 'INV-TEST-001', ts: Date.now(), customerName: 'Test Customer', customerPhone: '9876543210', customerPin: '734001', lines: [{ name: 'Sample Cotton Shirt', size: 'M', vlabel: 'M', qty: 2, price: 599, mrp: 799, disc: 50 }, { name: 'Sample Kurti', size: 'L', vlabel: 'Color: Blue', qty: 1, price: 899, mrp: 999, disc: 0 }], subtotal: 2047, billDisc: 47, exchAdj: 200, total: 1800, tax: 85.7, payments: { cash: 1800, upi: 0, card: 0, due: 0 }, payMode: 'Cash', tendered: 2000, change: 200 });
A.psTest = doPrint => {
  A.psSave(true); const s = demoSale(), f = paperSize();
  if (doPrint) printHTML(invoiceHTML(s, f), f);
  else modal('Invoice Preview (sample)', `<div class="bg-slate-100 p-3 rounded-lg overflow-auto max-h-[70vh]">${thermalNote(f)}<div id="psPrevBox" class="bg-white mx-auto shadow" style="width:fit-content;padding:8px">${invoiceHTML(s, f)}</div></div><div class="flex flex-wrap justify-end items-center gap-2 mt-3">${qrSwitchHTML()}<button class="${BP}" onclick="A.psTest(1)">🖨 Test Print</button><button class="${BG}" onclick="A.closeModal()">Close</button></div>`, true);
};

/* ===================== 12. ONLINE ORDERS ===================== */
const ORD_STATUS = ['Pending', 'Confirmed', 'Out for Delivery', 'Delivered', 'Failed/Returned', 'Cancelled'];
const stColor = s => ({ Pending: 'bg-amber-100 text-amber-700', Confirmed: 'bg-blue-100 text-blue-700', 'Out for Delivery': 'bg-sky-100 text-sky-700', Delivered: 'bg-emerald-100 text-emerald-700', 'Failed/Returned': 'bg-red-100 text-red-700', Cancelled: 'bg-slate-200 text-slate-600' }[s] || 'bg-slate-100');
const boys = () => S.users.filter(u => u.role === 'Delivery Boy' && u.active);
const boyName = id => S.users.find(u => u.id === id)?.name || '';
const priceMismatch = o => o.lines.some(l => { const it = S.items.find(i => i.id === l.itemId); return it && priceOf(it, l.size) !== num(l.price); });
const lineImg = l => l.photo || S.items.find(i => i.id === l.itemId)?.photo || '';
const ordLinesHTML = o => o.lines.map(x => `<div class="flex items-center gap-2 py-1">${thumbImg(lineImg(x), 'w-12 h-12')}<div class="min-w-0 flex-1"><div class="font-semibold text-sm truncate">${esc(x.name)}</div><div class="text-xs text-slate-500">${esc(lineLbl(x, itemOf(x)))} × ${x.qty}</div></div><div class="text-sm font-semibold">${money(x.price * x.qty)}</div></div>`).join('');
const ordList = () => S.orders.filter(o => S.ordF === 'All' || (S.ordF === 'Outsourced' ? o.outsourced : o.status === S.ordF)).sort((a, b) => b.ts - a.ts);
PAGES.orders = () => {
  const l = ordList(), mg = can('canManageOrders');
  const html = title('Online Orders', `<a class="${BGR}" target="_blank" href="https://wa.me/?text=${encodeURIComponent('Shop online: ' + storeLink())}">Share Store Link</a><button class="${BG}" onclick="A.copy('shop')">Copy Store Link</button>`) +
    `<div class="flex flex-wrap gap-1 mb-3">${['All', ...ORD_STATUS, 'Outsourced'].map(s => `<button class="sz ${S.ordF === s ? 'sel' : ''} !py-1.5" onclick="A.ordF('${s}')">${s} (${s === 'All' ? S.orders.length : s === 'Outsourced' ? S.orders.filter(o => o.outsourced).length : S.orders.filter(o => o.status === s).length})</button>`).join('')}</div>
    <div class="grid md:grid-cols-2 xl:grid-cols-3 gap-3 items-start">${l.map(o => card(`<div class="cursor-pointer select-none" onclick="A.ordTog('${o.id}')" title="Click to expand / collapse"><div class="flex justify-between items-start gap-2"><div class="min-w-0"><div class="font-bold">${esc(o.no)}</div><div class="text-xs text-slate-500">${fdt(o.ts)}</div></div><div class="text-right shrink-0"><span class="chip ${stColor(o.status)}">${esc(o.status)}</span>${o.outsourced ? '<div class="mt-1"><span class="chip bg-violet-100 text-violet-700">📦 Outsourced</span></div>' : ''}</div></div><div class="flex items-center justify-between gap-2 mt-1.5 text-sm"><span class="truncate min-w-0"><b>${esc(o.customer?.name)}</b> <span class="text-xs text-slate-500">• ${o.lines.length} item${o.lines.length === 1 ? '' : 's'}</span></span><span class="shrink-0 flex items-center gap-2"><b>${money(o.total)}</b><span id="ordc_${o.id}" class="text-slate-400 text-xs">${ORDO[o.id] ? '▲' : '▼'}</span></span></div></div><div id="ordb_${o.id}" class="${ORDO[o.id] ? '' : 'hidden'}">
    <div class="mt-2 text-sm"><b>${esc(o.customer?.name)}</b> • <a class="text-indigo-600" href="tel:${esc(o.customer?.phone)}">${esc(o.customer?.phone)}</a><br><span class="text-slate-600">${o.type === 'pickup' ? '🏪 Store Pickup' : '🛵 ' + esc(o.customer?.address)}</span>${o.customer?.pin ? `<br><span class="text-slate-700">📮 Pin Code: <b>${esc(o.customer.pin)}</b></span>` : ''}${o.note ? `<br><i class="text-xs">“${esc(o.note)}”</i>` : ''}</div>
    <div class="mt-2 divide-y border-t">${ordLinesHTML(o)}</div>
    <div class="flex justify-between font-bold mt-2"><span>Total ${o.delivery ? '<small class="font-normal text-slate-500">(incl. delivery ' + money(o.delivery) + ')</small>' : ''}</span><span>${money(o.total)}</span></div>
    ${priceMismatch(o) ? '<div class="text-xs text-red-600 mt-1">⚠ Price differs from current catalog — verify before confirming</div>' : ''}
    ${upiPayLine(o)}
    ${o.assignedDeliveryBoyId ? `<div class="text-xs mt-1">🛵 ${esc(boyName(o.assignedDeliveryBoyId))}</div>` : ''}${o.outsourced ? `<div class="text-xs mt-1 text-violet-700">📦 ${esc(o.outsource?.partner)} ${o.outsource?.tracking ? '• ' + esc(o.outsource.tracking) : ''}</div>` : ''}${o.status === 'Delivered' ? `<div class="text-xs mt-1 text-emerald-700">Collected ${money(o.collected)} (${esc(o.payMode)}) ${o.finalized ? '• stock & accounts updated' : '• finalizing…'}</div>` : ''}${o.deliveryNote ? `<div class="text-xs text-red-600">Note: ${esc(o.deliveryNote)}</div>` : ''}
    <div class="mt-3 space-y-2"><div class="flex flex-wrap gap-1"><button class="${BG}" onclick="A.ordView('${o.id}')">🔍 Details</button><button class="${BG}" onclick="A.ordPrint('${o.id}')">🖨 Print</button><button class="${BG} !bg-amber-100 !text-amber-800" onclick="A.shipLabel('${o.id}')">🏷 Shipping Label</button>${mg && can('canCreateBill') && !['Cancelled', 'Failed/Returned'].includes(o.status) ? (o.finalized || o.saleId ? `<button class="${BG} !bg-emerald-100 !text-emerald-700" onclick="A.ordBilled('${o.id}')">✔ Billed</button>` : `<button class="${BP}" onclick="A.ordToPos('${o.id}')">🧾 Bill in POS</button>`) : ''}</div>
    ${mg ? `${o.type !== 'pickup' && ['Pending', 'Confirmed', 'Out for Delivery'].includes(o.status) ? `<select class="${IN}" onchange="A.assign('${o.id}',this.value)"><option value="">— Assign delivery boy —</option>${boys().map(b => `<option value="${b.id}" ${o.assignedDeliveryBoyId === b.id ? 'selected' : ''}>${esc(b.name)}</option>`).join('')}</select>` : ''}
    <div class="flex flex-wrap gap-1">${o.status === 'Pending' ? `<button class="${BP}" onclick="A.ordSt('${o.id}','Confirmed')">Confirm</button>` : ''}${o.status === 'Confirmed' && o.type !== 'pickup' ? `<button class="${BP}" onclick="A.ordSt('${o.id}','Out for Delivery')">Out for Delivery</button>` : ''}${['Confirmed', 'Out for Delivery'].includes(o.status) ? `<button class="${BGR}" onclick="A.delivered('${o.id}')">${o.type === 'pickup' ? 'Picked up' : 'Delivered'}</button>` : ''}${['Out for Delivery'].includes(o.status) ? `<button class="${BR}" onclick="A.ordSt('${o.id}','Failed/Returned')">Failed</button>` : ''}${['Pending', 'Confirmed'].includes(o.status) ? `<button class="${BR}" onclick="A.ordSt('${o.id}','Cancelled')">Cancel</button>` : ''}
    ${o.type !== 'pickup' && ['Pending', 'Confirmed', 'Out for Delivery'].includes(o.status) ? `<button class="${BG} !bg-violet-100 !text-violet-700" onclick="A.outForm('${o.id}')">📦 ${o.outsourced ? 'Outsource Info' : 'Outsource Delivery'}</button>` : ''}${o.outsourced ? `<button class="${BGR}" onclick="A.outWaModal('${o.id}')">📲 WhatsApp</button>` : ''}
    <a class="${BG}" target="_blank" href="${wa(o.customer?.phone, `Hi ${o.customer?.name}, your order ${o.no} from ${S.settings.storeName} is ${o.status}.`)}">💬</a></div>` : ''}</div></div>`)).join('') || '<div class="text-slate-400 p-8">No orders</div>'}</div>`;
  return { html };
};
A.ordF = s => { S.ordF = s; renderPage(); };
A.ordSt = (id, st) => run(async () => { if (!can('canManageOrders')) throw new Error('No permission'); await updateDoc(sdoc('online_orders', id), { status: st, updatedAt: Date.now() }); toast('Order ' + st); });
A.assign = (id, bid) => run(async () => { const bu = S.users.find(x => x.id === bid), u = { assignedDeliveryBoyId: bid || null, boyName: bu?.name || '', boyPhone: bu?.phone || '', updatedAt: Date.now() }; if (bid) u.outsourced = false; await updateDoc(sdoc('online_orders', id), u); toast(bid ? 'Assigned to ' + boyName(bid) : 'Unassigned'); });

/* ---- order details + print slip ---- */
A.ordView = id => {
  const o = S.orders.find(x => x.id === id); if (!o) return;
  modal('Order ' + esc(o.no), `<div class="space-y-3 text-sm"><div class="flex flex-wrap items-center justify-between gap-2"><div class="text-slate-500">${fdt(o.ts)}</div><div><span class="chip ${stColor(o.status)}">${esc(o.status)}</span> ${o.outsourced ? '<span class="chip bg-violet-100 text-violet-700">📦 Outsourced</span>' : ''}</div></div>
  <div class="border rounded-lg p-3 space-y-0.5"><div class="font-semibold text-base">${esc(o.customer?.name)}</div><div>📞 <a class="text-indigo-600" href="tel:${esc(o.customer?.phone)}">${esc(o.customer?.phone)}</a></div><div>${o.type === 'pickup' ? '🏪 Store Pickup' : '🛵 ' + esc(o.customer?.address)}</div>${o.customer?.pin ? `<div>📮 Pin Code: <b class="text-base">${esc(o.customer.pin)}</b></div>` : ''}${o.note ? `<div class="italic text-slate-600">“${esc(o.note)}”</div>` : ''}</div>
  <div class="border rounded-lg divide-y">${o.lines.map(x => { const it = itemOf(x), ph = (it?.photos?.length ? it.photos : [lineImg(x)]).filter(Boolean);
    return `<div class="flex gap-3 p-2">${thumbImg(lineImg(x), 'w-20 h-20')}<div class="flex-1 min-w-0"><div class="font-semibold">${esc(x.name)}</div><div class="text-xs text-slate-500">${esc(lineLbl(x, it))} × ${x.qty} @ ${money(x.price)}</div>${ph.length > 1 ? `<div class="flex gap-1 mt-1">${ph.slice(0, 5).map(p => thumbImg(p, 'w-9 h-9')).join('')}</div>` : ''}</div><div class="font-semibold">${money(x.price * x.qty)}</div></div>`; }).join('')}</div>
  <div class="flex justify-between"><span>Subtotal</span><b>${money(o.subtotal)}</b></div><div class="flex justify-between"><span>Delivery</span><b>${money(o.delivery)}</b></div><div class="flex justify-between text-lg"><span>Total</span><b class="text-indigo-700">${money(o.total)}</b></div>
  ${o.outsourced ? `<div class="bg-violet-50 rounded-lg p-2 text-xs">📦 Outsourced to <b>${esc(o.outsource?.partner)}</b>${o.outsource?.tracking ? ' • Tracking ' + esc(o.outsource.tracking) : ''}${num(o.outsource?.charge) ? ' • Charge ' + money(o.outsource.charge) : ''}${o.outsource?.note ? '<br>' + esc(o.outsource.note) : ''}</div>` : ''}
  <div class="flex flex-wrap gap-2 justify-end"><button class="${BP}" onclick="A.ordPrint('${id}')">🖨 Print order slip</button>${o.outsourced ? `<button class="${BGR}" onclick="A.outWaModal('${id}')">📲 WhatsApp</button>` : ''}<button class="${BG}" onclick="A.closeModal()">Close</button></div></div>`, true);
};
function orderSlipHTML(o, fmt) {
  const p = normPaper(fmt), th = p === '58' || p === '80', cls = p === '58' ? 'inv-t58' : p === '80' ? 'inv-thermal' : p === 'a5' ? 'inv-a5' : 'inv-a4', st = S.settings, sz = th ? 22 : 30;
  const slip = `<div class="inv ${cls}"><div class="c"><b style="font-size:${th ? 14 : 20}px">${esc(st.storeName)}</b>${st.address ? '<br>' + esc(st.address) : ''}${st.phone ? '<br>Ph: ' + esc(st.phone) : ''}<br><b>ORDER SLIP</b></div><hr>
  <div>Order: <b>${esc(o.no)}</b> (${esc(o.status)})<br>Date: ${fdt(o.ts)}<br>Customer: <b>${esc(o.customer?.name)}</b> ${esc(o.customer?.phone)}<br>${o.type === 'pickup' ? 'Store Pickup' : 'Address: ' + esc(o.customer?.address)}${o.customer?.pin ? '<br>PIN CODE: <b>' + esc(o.customer.pin) + '</b>' : ''}${o.outsourced ? '<br>Outsourced: ' + esc(o.outsource?.partner) + (o.outsource?.tracking ? ' / ' + esc(o.outsource.tracking) : '') : ''}${o.note ? '<br>Note: ' + esc(o.note) : ''}</div><hr>
  <table><thead><tr><th>Item</th><th class="c">Qty</th><th class="r">Amt</th></tr></thead><tbody>${o.lines.map(l => { const src = lineImg(l); return `<tr><td>${VIEW.img && src ? `<img src="${esc(src)}" style="width:${sz}px;height:${sz}px;object-fit:cover;vertical-align:middle;margin-right:3px">` : ''}${esc(l.name)} (${esc(lineLbl(l, itemOf(l)))})</td><td class="c">${l.qty}</td><td class="r">${(l.price * l.qty).toFixed(2)}</td></tr>`; }).join('')}</tbody></table><hr>
  <table><tr><td>Subtotal</td><td class="r">${money(o.subtotal)}</td></tr><tr><td>Delivery</td><td class="r">${money(o.delivery)}</td></tr><tr><td colspan="2" style="font-size:${th ? 14 : 16}px"><b>TOTAL</b> <b style="float:right">${money(o.total)}</b></td></tr></table><hr><div class="c">${o.payMode === 'Prepaid' ? 'Prepaid' : 'Cash / UPI on delivery'}<br>${esc(PS.footer)}</div></div>`;
  return th ? slip.replace(/₹/g, 'Rs. ') : slip;
}
A.ordPrint = id => { const o = S.orders.find(x => x.id === id); if (!o) return; const f = paperSize(); printHTML(orderSlipHTML(o, f), f); };

/* ---- Outsource delivery + ready WhatsApp message ---- */
A.outForm = id => {
  const o = S.orders.find(x => x.id === id), u = o.outsource || {};
  modal('📦 Outsource Delivery — ' + esc(o.no), `<div class="space-y-3"><div><label class="${LBL}">Courier / Delivery partner *</label><input id="ou_p" class="${IN}" value="${esc(u.partner)}" placeholder="e.g. DTDC, Delhivery, local transport"></div>
    <div class="grid grid-cols-2 gap-3"><div><label class="${LBL}">Tracking / AWB no.</label><input id="ou_t" class="${IN}" value="${esc(u.tracking)}"></div><div><label class="${LBL}">Courier charge ₹</label><input id="ou_c" type="number" class="${IN}" value="${num(u.charge) || ''}"></div></div>
    <div><label class="${LBL}">Note (optional)</label><input id="ou_n" class="${IN}" value="${esc(u.note)}"></div><p class="text-xs text-slate-500">The order is marked <b>Outsourced</b> + <b>Out for Delivery</b> and a ready WhatsApp message to the customer (${esc(o.customer?.phone)}) is prepared.</p></div>
    <div class="flex justify-end gap-2 mt-4"><button class="${BG}" onclick="A.closeModal()">Cancel</button><button class="${BP}" onclick="A.outSave('${id}')">Mark Outsourced &amp; Prepare WhatsApp</button></div>`);
};
A.outSave = id => run(async () => {
  if (!can('canManageOrders')) throw new Error('No permission');
  const o = S.orders.find(x => x.id === id), u = { partner: val('ou_p').trim(), tracking: val('ou_t').trim(), charge: num(val('ou_c')), note: val('ou_n').trim(), at: Date.now() };
  if (!u.partner) throw new Error('Enter the courier / delivery partner name');
  await updateDoc(sdoc('online_orders', id), { outsourced: true, outsource: u, status: 'Out for Delivery', assignedDeliveryBoyId: null, updatedAt: Date.now() });
  closeModal(); toast('Marked as Outsource Delivery', 'info'); waModal({ ...o, outsourced: true, outsource: u, status: 'Out for Delivery' });
});
const outMsg = o => { const u = o.outsource || {}; return [`Hello ${o.customer?.name || ''},`, `Your order *${o.no}* from ${S.settings.storeName} has been handed over for outsourced delivery 📦`, u.partner ? 'Courier / Partner: ' + u.partner : null, u.tracking ? 'Tracking / AWB: ' + u.tracking : null, u.note ? 'Note: ' + u.note : null, '', 'Items:', ...o.lines.map(l => `• ${l.name} (${lineLbl(l, itemOf(l))}) × ${l.qty}`), '', 'Delivery address: ' + (o.customer?.address || '') + (o.customer?.pin ? ' - PIN ' + o.customer.pin : ''), 'Contact: ' + (o.customer?.phone || ''), 'Order total: ' + money(o.total) + (o.payMode === 'Prepaid' ? ' (prepaid)' : ' (cash on delivery)'), '', 'Thank you for shopping with us! 🙏'].filter(x => x !== null).join('\n'); };
function waModal(o) {
  const msg = outMsg(o);
  modal('📲 WhatsApp message — ' + esc(o.no), `<div class="space-y-3"><div class="text-sm text-slate-600">Ready message for <b>${esc(o.customer?.name)}</b> (${esc(o.customer?.phone)}) — you can edit it before sending:</div><textarea id="ou_msg" rows="10" data-p="${esc(o.customer?.phone)}" class="${IN}" oninput="document.getElementById('ou_wa').href=A.waHref(this.dataset.p,this.value)">${esc(msg)}</textarea>
    <div class="flex flex-wrap gap-2"><a id="ou_wa" class="${BGR}" target="_blank" href="${wa(o.customer?.phone, msg)}">💬 Send on WhatsApp</a><button class="${BG}" onclick="A.cpv(document.getElementById('ou_msg').value)">Copy</button><button class="${BG}" onclick="A.closeModal()">Close</button></div></div>`);
}
A.outWaModal = id => { const o = S.orders.find(x => x.id === id); if (o) waModal(o); };
A.waHref = wa;

/* ---- delivered / finalize ---- */
A.delivered = id => {
  const o = S.orders.find(x => x.id === id);
  modal('Mark ' + (o.type === 'pickup' ? 'Picked up' : 'Delivered') + ' — ' + esc(o.no), `<div class="space-y-3"><div class="text-sm">Order total: <b>${money(o.total)}</b></div><div><label class="${LBL}">Amount collected ₹</label><input id="dl_a" type="number" class="${IN}" value="${num(o.total)}"></div>
  <div><label class="${LBL}">Payment mode</label><select id="dl_m" class="${IN}"><option>Cash</option><option>UPI</option><option>Card</option><option value="Prepaid">Already paid online</option></select></div></div>
  <div class="flex justify-end gap-2 mt-4"><button class="${BG}" onclick="A.closeModal()">Cancel</button><button class="${BGR}" onclick="A.deliveredSave('${id}')">Confirm</button></div>`);
};
A.deliveredSave = id => run(async () => {
  const m = val('dl_m');
  await updateDoc(sdoc('online_orders', id), { status: 'Delivered', collected: m === 'Prepaid' ? 0 : num(val('dl_a')), payMode: m, deliveredAt: Date.now(), deliveredDate: today(), needsFinalize: true, updatedAt: Date.now() });
  closeModal(); toast('Marked delivered');
});
const fin = new Set();
function autoFinalize() {
  if (!S.user || S.user.isDelivery || !S.loaded.items || !can('canManageOrders')) return;
  S.orders.forEach(o => { if (o.status === 'Delivered' && !o.finalized && !fin.has(o.id)) { fin.add(o.id); finalizeOrder(o).catch(e => { fin.delete(o.id); console.error(e); }); } });
}
async function finalizeOrder(o) {
  const ref = sdoc('online_orders', o.id), cur = await getDoc(ref);
  if (!cur.exists() || cur.data().finalized) return;
  const b = writeBatch(db); let cost = 0, tax = 0;
  const lines = o.lines.map(l => {
    const it = S.items.find(i => i.id === l.itemId) || {}, c = costOf(it, l.size); cost += c * l.qty; tax += l.price * l.qty * num(it.gst) / (100 + num(it.gst));
    if (it.id) stockOp(b, it, l.size, -l.qty);
    return { itemId: l.itemId, name: l.name, size: l.size, vlabel: l.vlabel || (it.id ? vLabel(it, l.size) : ''), qty: l.qty, price: l.price, mrp: num(l.mrp), disc: 0, net: l.price * l.qty, gst: num(it.gst), cost: c };
  });
  const total = num(o.total), col = Math.min(total, num(o.collected)), pm = o.payMode;
  const pay = { cash: 0, upi: 0, card: 0, due: 0 };
  if (pm === 'Prepaid') pay.upi = total; else if (pm === 'Cash') pay.cash = col; else if (pm === 'UPI') pay.upi = col; else if (pm === 'Card') pay.card = col;
  pay.due = Math.max(0, total - pay.cash - pay.upi - pay.card);
  let custId = '';
  const ph = (o.customer?.phone || '').trim();
  const ex = S.customers.find(c => c.phone && c.phone === ph);
  if (ex) custId = ex.id; else if (pay.due > 0 || ph) { const cr = doc(scol('customers')); custId = cr.id; b.set(cr, { name: o.customer?.name || 'Online customer', phone: ph, address: o.customer?.address || '', pin: o.customer?.pin || '', due: 0, createdAt: Date.now() }); }
  if (pay.due > 0) b.update(sdoc('customers', custId), { due: increment(pay.due) });
  const sref = doc(scol('sales'));
  const date = o.deliveredDate || today();
  b.set(sref, { no: o.no, date, ts: o.deliveredAt || Date.now(), customerId: custId, customerName: o.customer?.name || '', customerPhone: ph, customerPin: o.customer?.pin || '', lines, subtotal: num(o.subtotal), billDisc: 0, delivery: num(o.delivery), total, tax: Math.round(tax * 100) / 100, payments: pay, payMode: pm, cost, profit: Math.round((total - tax - cost) * 100) / 100, source: 'online', deliveryBoyId: o.assignedDeliveryBoyId || '', outsourced: !!o.outsourced, by: S.user.name });
  b.update(ref, { finalized: true, saleId: sref.id, needsFinalize: false });
  await b.commit(); toast('Order ' + o.no + ' → stock & accounts updated', 'info');
}

/* ===================== 13. DELIVERY BOYS (admin page) ===================== */
PAGES.delivery = () => {
  const t = today();
  const html = title('Delivery Boys', isOwner() ? `<button class="${BP}" onclick="A.userForm('','Delivery Boy')">+ Add Delivery Boy</button>` : '') + linksCard() +
    card(`<div class="scroll-x"><table class="tbl"><thead><tr><th>Name</th><th>Login</th><th>Status</th><th>Active</th><th>Delivered today</th><th>Cash collected today</th><th>UPI/Card today</th><th>Total delivered</th></tr></thead><tbody>${S.users.filter(u => u.role === 'Delivery Boy').map(u => {
      const os = S.orders.filter(o => o.assignedDeliveryBoyId === u.id), dt = os.filter(o => o.status === 'Delivered' && o.deliveredDate === t);
      return `<tr><td><b>${esc(u.name)}</b><div class="text-xs text-slate-500">${esc(u.phone)}</div></td><td>${esc(u.loginId)}</td><td><span class="chip ${u.active ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-200'}">${u.active ? 'Active' : 'Inactive'}</span></td>
      <td>${os.filter(o => o.status === 'Out for Delivery').length} out / ${os.filter(o => o.status === 'Confirmed').length} assigned</td><td>${dt.length}</td><td class="font-semibold">${money(sum(dt.filter(o => o.payMode === 'Cash'), o => o.collected))}</td><td>${money(sum(dt.filter(o => o.payMode === 'UPI' || o.payMode === 'Card'), o => o.collected))}</td><td>${os.filter(o => o.status === 'Delivered').length}</td></tr>`;
    }).join('') || '<tr><td colspan="8" class="text-center py-6 text-slate-400">No delivery boys yet</td></tr>'}</tbody></table></div>`);
  return { html };
};

/* ===================== 14. SUPPLIERS & PURCHASE ENTRY ===================== */
A.del = (col, id) => { if (!can('canDeleteRecords')) return toast('No permission', 'err'); if (confirm('Delete permanently?')) run(async () => { await deleteDoc(sdoc(col, id)); toast('Deleted'); }); };
A.supForm = () => modal('New Supplier', `<div class="space-y-3"><div><label class="${LBL}">Name *</label><input id="su_n" class="${IN}"></div><div><label class="${LBL}">Phone</label><input id="su_p" class="${IN}"></div><div><label class="${LBL}">Opening balance owed ₹</label><input id="su_b" type="number" class="${IN}" value="0"></div><div><label class="${LBL}">Supplier GSTIN (optional — for GST purchase report)</label><input id="su_g" maxlength="15" class="${IN}" style="text-transform:uppercase"></div><div><label class="${LBL}">Supplier UPI ID (for online payment QR)</label><input id="su_u" class="${IN}" placeholder="name@bank"></div><div><label class="${LBL}">Bank details (A/C no, IFSC) — optional</label><input id="su_bk" class="${IN}"></div></div><div class="flex justify-end gap-2 mt-4"><button class="${BG}" onclick="A.closeModal()">Cancel</button><button class="${BP}" onclick="A.supSave()">Save</button></div>`);
A.supSave = () => run(async () => {
  const n = val('su_n').trim(); if (!n) throw new Error('Name required');
  const d = { name: n, phone: val('su_p'), gstin: val('su_g').trim().toUpperCase(), upi: val('su_u').trim(), bank: val('su_bk').trim(), balance: num(val('su_b')), createdAt: Date.now() }, r = await addDoc(scol('suppliers'), d);
  if (!S.suppliers.find(x => x.id === r.id)) S.suppliers.push({ id: r.id, ...d });
  PE.supplier = r.id; closeModal(); toast('Supplier added'); if (S.page === 'purchase') renderPage();
});
A.purForm = sid => { PE.supplier = sid; A.go('purchase'); };   // "+ Purchase" on a supplier now opens the Purchase Entry page with that supplier selected
A.supPayForm = sid => modal('Pay Supplier', `<div class="space-y-3"><div><label class="${LBL}">Amount ₹</label><input id="sp_a" type="number" class="${IN}"></div><div><label class="${LBL}">Mode</label><select id="sp_m" class="${IN}"><option>Cash</option><option>UPI</option><option>Card</option></select></div></div><div class="flex justify-end gap-2 mt-4"><button class="${BG}" onclick="A.closeModal()">Cancel</button><button class="${BP}" onclick="A.supPaySave('${sid}')">Save</button></div>`);
A.supPaySave = sid => run(async () => { const a = num(val('sp_a')); if (a <= 0) throw new Error('Enter amount'); const b = writeBatch(db); b.set(doc(scol('supplier_payments')), { supplierId: sid, amount: a, mode: val('sp_m'), date: today(), ts: Date.now() }); b.update(sdoc('suppliers', sid), { balance: increment(-a) }); await b.commit(); closeModal(); toast('Payment recorded'); });
A.supLedger = sid => {
  const cost = can('canViewCostPrice');
  const e = [...S.purchases.filter(p => p.supplierId === sid).map(p => ({ ts: p.ts, t: 'Purchase' + (p.billNo ? ' #' + esc(p.billNo) : '') + (cost ? ' (' + p.lines.map(l => `${esc(l.name)} ${esc(lineLbl(l, itemOf(l)))}×${l.qty}`).join(', ') + ')' : ''), dr: p.total, cr: p.paid })), ...S.supPays.filter(p => p.supplierId === sid).map(p => ({ ts: p.ts, t: 'Payment (' + p.mode + ')', dr: 0, cr: p.amount }))].sort((a, b) => a.ts - b.ts);
  modal('Supplier Ledger — ' + esc(S.suppliers.find(s => s.id === sid).name), `<div class="scroll-x"><table class="tbl"><thead><tr><th>Date</th><th>Details</th><th>Bill</th><th>Paid</th></tr></thead><tbody>${e.map(x => `<tr><td>${fdt(x.ts)}</td><td>${x.t}</td><td>${money(x.dr)}</td><td>${money(x.cr)}</td></tr>`).join('') || '<tr><td colspan="4" class="text-center py-4 text-slate-400">No entries</td></tr>'}</tbody></table></div>`, true);
};

/* ---------- Purchase Entry page ---------- */
const PE = { supplier: '', billNo: '', date: '', lines: [], pay: { cash: 0, upi: 0, card: 0 }, note: '', q: '' };
const peKeys = it => variantsOf(it).length ? [...variantsOf(it).map(v => v.id), ...SIZES.filter(s => num(it.sizeStock?.[s]) > 0)] : SIZES;
const peDefKey = it => variantsOf(it).length ? variantsOf(it)[0].id : (SIZES.find(s => num(it.sizeStock?.[s]) > 0) || 'M');
const purCash = p => p.payments ? num(p.payments.cash) : (p.payMode === 'Cash' ? num(p.paid) : 0);
function peCalc() {
  const L = PE.lines.filter(l => l.itemId), total = sum(L, l => l.qty * l.cost), paid = num(PE.pay.cash) + num(PE.pay.upi) + num(PE.pay.card);
  return { qty: sum(L, l => l.qty), mrp: sum(L, l => l.qty * l.mrp), sale: sum(L, l => l.qty * l.price), total, paid, due: Math.max(0, total - paid), over: Math.max(0, paid - total) };
}
function pePaySumHTML(c) {
  return `<div class="grid grid-cols-3 gap-1 text-center"><div class="rounded-lg bg-emerald-50 border border-emerald-200 py-1"><div class="text-[10px] text-slate-500">Final Price</div><b class="text-emerald-800">${money(c.total)}</b></div><div class="rounded-lg bg-sky-50 border border-sky-200 py-1"><div class="text-[10px] text-slate-500">Total Paid</div><b class="text-sky-700">${money(c.paid)}</b></div><div class="rounded-lg py-1 border ${c.due > 0 ? 'bg-red-50 border-red-300' : 'bg-emerald-50 border-emerald-200'}"><div class="text-[10px] text-slate-500">Due / Remaining</div><b class="${c.due > 0 ? 'text-red-600' : 'text-emerald-700'}">${money(c.due)}</b></div></div>${c.over > 0 ? `<div class="mt-1.5 rounded-lg bg-red-600 text-white text-center text-xs py-1">Paid is ${money(c.over)} more than the bill — reduce a payment amount</div>` : ''}${c.due > 0 && c.total > 0 ? '<div class="text-[11px] text-slate-500 mt-1">The remaining amount is added to the supplier due (মহাজন বাকি).</div>' : ''}`;
}
function peBarHTML(c) {
  const ok = c.qty > 0;
  return `<div class="flex flex-wrap items-center gap-2"><div class="flex items-center">${barCell('Total Quantity', 'peBarQty', c.qty)}${barCell('Total MRP', 'peBarMrp', money(c.mrp))}${barCell('Total Sale Value', 'peBarSale', money(c.sale), 'text-sky-700')}${barCell('Final Price (Purchase)', 'peBarTot', money(c.total), 'text-emerald-700 !text-2xl md:!text-3xl')}</div>
    <div class="ml-auto flex flex-wrap gap-2"><button class="${BG} !px-4 !py-2.5" onclick="A.peBcNow()">🏷 Barcode Print</button><button class="${BP} !px-5 !py-2.5" ${ok ? '' : 'disabled style="opacity:.5"'} onclick="A.peSave()">✔ ${PE.editId ? 'Update' : 'Save'} Purchase &amp; Update Stock</button><button class="${BG} !px-5 !py-2.5" onclick="A.peReset()">Cancel</button></div></div>`;
}
function peResHTML() {
  const q = PE.q.trim().toLowerCase(); if (!q) return '';
  const l = peItems().filter(i => itemPrefix(i, q)).slice(0, 8);
  return l.map(i => `<div class="border rounded-lg p-2 text-sm bg-white"><div class="font-semibold truncate">${esc(i.name)} <span class="text-xs text-slate-400">${esc(i.color)}</span></div><div class="flex flex-wrap gap-1 mt-1">${variantsOf(i).length ? variantsOf(i).map(v => `<button class="sz" onclick="A.peAddKey('${i.id}','${v.id}')">＋ ${esc(v.label)} · ${esc(v.barcode)}</button>`).join('') : `<button class="sz" onclick="A.peAddKey('${i.id}','')">＋ Add ${esc(i.sku)}</button>`}</div></div>`).join('') || '<div class="text-xs text-slate-400 p-1">No product found — use “+ New Product”</div>';
}
function peGridRefresh() { const g = $('#peGrid'); if (!g) return; g.innerHTML = peResHTML(); g.classList.toggle('hidden', !PE.q.trim()); }
function peTblHTML() {
  const cols = colsVisible(PVIEW, peDefs());
  const head = `<tr>${cols.map(d => `<th data-c="${d.k}" class="${d.thc || ''}">${d.k === 'act' ? '' : d.label}</th>`).join('')}</tr>`;
  const rows = PE.lines.map((l, i) => { const it = S.items.find(x => x.id === l.itemId); if (!it) return ''; return `<tr class="${HL.pur === l.itemId + '|' + l.size ? 'row-hl' : ''}">${cols.map(d => d.td(l, i, it).replace('<td', '<td data-c="' + d.k + '"')).join('')}</tr>`; }).join('');
  return `${PE.colOpen ? colPanel('pur') : ''}<div class="flex-1 min-h-0 overflow-auto rounded-lg border border-slate-200"><table class="tbl text-xs"><thead>${head}</thead><tbody>${rows || `<tr><td colspan="${cols.length}" class="text-center text-slate-400 py-12"><div class="text-4xl mb-1">📥</div>Scan a barcode or search a product above, then press Enter or “Add”</td></tr>`}</tbody></table></div>`;
}
function peSideHTML(c) {
  const pay = (k, ic, l) => `<div class="flex items-center gap-1.5"><label class="w-[100px] text-xs font-bold text-slate-700 whitespace-nowrap">${ic} ${l}</label><input id="pep_${k}" type="number" min="0" class="${IN} !py-1.5" placeholder="0" value="${PE.pay[k] || ''}" oninput="A.pePay('${k}',this.value)"><button class="sz !px-2" title="Put the remaining amount here" onclick="A.peFill('${k}')">Rest</button></div>`;
  return sbox('SUPPLIER (মহাজন)', 'bg-teal-200 text-teal-900', `${peSupPicker()}
    <div class="grid grid-cols-2 gap-1.5"><div><label class="text-[10px] font-semibold text-slate-600">Supplier bill no.</label><input class="${IN} !py-1.5" value="${esc(PE.billNo)}" oninput="A.peF('billNo',this.value)"></div><div><label class="text-[10px] font-semibold text-slate-600">Purchase date</label><input type="date" class="${IN} !py-1.5" value="${esc(PE.date)}" onchange="A.peF('date',this.value)"></div></div>`) +
  sbox('PAYMENT TO SUPPLIER', 'bg-emerald-200 text-emerald-900', `<div class="space-y-1.5">${pay('cash', '💵', 'Cash')}${pay('upi', '📱', 'PhonePe')}${pay('card', '💳', 'Card')}</div><div id="pePaySum" class="mt-2">${pePaySumHTML(c)}</div>`) +
  sbox('NOTE', 'bg-amber-200 text-amber-900', `<input class="${IN} !py-1.5" placeholder="Optional note" value="${esc(PE.note)}" oninput="A.peF('note',this.value)">`);
}
PAGES.purchase = () => {
  if (!PE.date) PE.date = today(); const c = peCalc(), hb = 'rounded-lg bg-white/20 hover:bg-white/35 px-3 py-1';
  const html = `<div class="fs-page border-4 border-emerald-400 rounded-2xl bg-gradient-to-br from-emerald-50 via-teal-50 to-sky-50 shadow-lg p-2">
    <div class="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 text-white px-3 py-1.5"><div class="flex items-center gap-2"><button class="${hb} text-sm" onclick="A.menu()">☰ Menu</button><h2 class="text-lg font-bold">📥 Purchase Entry (পারচেজ)</h2>${PE.editId ? '<span class="chip bg-red-600 text-white">✏️ Editing saved purchase</span>' : ''}</div>
      <div class="flex flex-wrap gap-1 text-xs"><button class="${hb}" onclick="A.supForm()">+ New Supplier</button>${can('canCreateEditStock') ? `<button class="${hb}" onclick="A.quickAdd('pur')">+ New Product</button>` : ''}<button class="${hb}" onclick="A.peRecent()">📜 Purchase History</button><button class="${hb}" title="Inactive products are hidden by default" onclick="A.peInact()">${PE.showInactive ? '👁 Inactive: shown' : '🙈 Inactive: hidden'}</button><button class="${hb} sp-btn" onclick="A.scanPosToggle()">${scanPosLbl()}</button><button class="${hb}" onclick="A.peCols()">⚙ Customize Columns</button></div></div>
    <div class="fs-body flex flex-col gap-2"><div class="grid lg:grid-cols-[minmax(0,1fr)_340px] lg:grid-rows-[minmax(0,1fr)] flex-1 min-h-0 gap-2 lg:gap-0">
      <div class="flex flex-col min-h-0 bg-white rounded-xl border-2 border-emerald-300 lg:rounded-r-none lg:border-r-[5px] lg:border-r-emerald-500 relative">
        <div class="bg-gradient-to-r from-emerald-100 to-teal-100 text-emerald-800 text-center text-[11px] font-bold tracking-widest py-1 rounded-t-lg">PRODUCTS PURCHASED</div>
        <div class="p-2 flex gap-2 items-center"><button class="${BP} !py-2 !px-3 text-xs" onclick="A.camScan('pur')">📷 Scan</button><div class="relative flex-1"><input id="peQ" class="${IN}" placeholder="Scan barcode or search product name, then press Enter" value="${esc(PE.q)}" autocomplete="off" oninput="A.peQ(this.value)" onkeydown="if(event.key==='Enter')A.peScan()"><div id="peGrid" class="${PE.q.trim() ? '' : 'hidden'} absolute z-30 left-0 right-0 top-full mt-1 bg-slate-50 border rounded-xl shadow-xl p-2 space-y-1.5 max-h-[55vh] overflow-y-auto">${peResHTML()}</div></div><button class="${BP} !px-5" onclick="A.peScan()">＋ Add</button></div>
        <div id="peTbl" class="px-2 pb-2 flex-1 min-h-0 flex flex-col">${peTblHTML()}</div>
      </div>
      <div id="peSide" class="min-h-0 overflow-y-auto lg:pl-3 space-y-2">${peSideHTML(c)}</div></div>
    <div id="peBar" class="shrink-0 bg-white border-[3px] border-emerald-500 rounded-xl shadow-lg px-3 py-2">${peBarHTML(c)}</div></div></div>`;
  return { html, after: () => { const q = $('#peQ'); if (q && !$('#modal')) q.focus(); } };
};
function peRender() { const t = $('#peTbl'); if (!t) return; t.innerHTML = peTblHTML(); peLive(); }
function peLive() {
  const c = peCalc(); PE.lines.forEach((l, i) => { const e = $('#pt_' + i); if (e) e.textContent = money(l.qty * l.cost); const it = S.items.find(x => x.id === l.itemId), n = peNet(l, it); [['pn_pre_', money(n.pre)], ['pn_post_', money(n.post)]].forEach(([id, t]) => { const x = $('#' + id + i); if (x) x.textContent = t; }); const pf = $('#pn_prof_' + i); if (pf) pf.innerHTML = peProfitTxt(l, it); });
  [['#peBarQty', c.qty], ['#peBarMrp', money(c.mrp)], ['#peBarSale', money(c.sale)], ['#peBarTot', money(c.total)], ['#pePaySum', pePaySumHTML(c)]].forEach(([s, h]) => { const e = $(s); if (e) e.innerHTML = h; });
  const bar = $('#peBar'); if (bar) { const b = bar.querySelector('button[onclick="A.peSave()"]'); if (b) { b.disabled = !c.qty; b.style.opacity = c.qty ? '' : '.5'; } }
}
A.peF = (k, v) => { PE[k] = v; };
A.peQ = v => { PE.q = v; peGridRefresh(); };
A.pePay = (k, v) => { PE.pay[k] = Math.max(0, num(v)); peLive(); };
A.peFill = k => { const c = peCalc(), cur = num(PE.pay[k]); PE.pay[k] = Math.max(0, c.total - (c.paid - cur)); const e = $('#pep_' + k); if (e) e.value = PE.pay[k] || ''; peLive(); };
A.peReset = () => { Object.assign(PE, { editId: '', billNo: '', date: today(), lines: [], pay: { cash: 0, upi: 0, card: 0 }, note: '', q: '' }); renderPage(); };
A.peRm = i => { PE.lines.splice(i, 1); peRender(); };
A.peQty = (i, d) => { const l = PE.lines[i]; if (!l) return; l.qty = Math.max(1, l.qty + d); peRender(); };
function peAddLine(it, key) {
  key = key || peDefKey(it); const ex = PE.lines.find(l => l.itemId === it.id && l.size === key);
  if (ex) ex.qty++; else PE.lines.push({ itemId: it.id, size: key, qty: 1, mrp: mrpOf(it, key), price: priceOf(it, key), disc: discOf(mrpOf(it, key), priceOf(it, key)), cost: can('canViewCostPrice') ? costOf(it, key) : 0 });
  PE.q = ''; const q = $('#peQ'); if (q) { q.value = ''; q.focus(); } peGridRefresh(); peRender();
}
function peAddItem(id) { const it = S.items.find(x => x.id === id); if (it) peAddLine(it, ''); }
A.peAddKey = (id, key) => { const it = S.items.find(x => x.id === id); if (it) peAddLine(it, key); };
A.peScan = () => {                                      // barcode scan or name + Enter / Add
  const t = PE.q.trim(); if (!t) return; const code = t.toLowerCase(); let hit = null;
  for (const x of peItems()) { if ((x.sku || '').toLowerCase() === code) { hit = { it: x, key: '' }; break; } const v = variantsOf(x).find(v => (v.barcode || '').toLowerCase() === code); if (v) { hit = { it: x, key: v.id }; break; } }
  if (!hit) { const m = peItems().filter(x => itemPrefix(x, code)); if (m.length === 1) hit = { it: m[0], key: '' }; else if (!m.length && looksBarcode(t)) return A.bcAssign(t, 'pur'); else return toast(m.length ? 'Several products match — pick one from the list' : 'Product not found — use “+ New Product”', m.length ? 'info' : 'err'); }
  peAddLine(hit.it, hit.key);
};
A.peSet = (i, k, v) => {
  const l = PE.lines[i]; if (!l) return; const it = S.items.find(x => x.id === l.itemId);
  if (k === 'size') { l.size = v; if (it) { l.mrp = mrpOf(it, v); l.price = priceOf(it, v); l.disc = discOf(l.mrp, l.price); l.manual = false; if (can('canViewCostPrice')) l.cost = costOf(it, v); } peRender(); return; }
  l[k] = k === 'qty' ? Math.max(1, Math.floor(num(v))) : v === '' && k !== 'mrp' && k !== 'cost' ? '' : Math.max(0, num(v));
  if (['mrp', 'disc', 'price'].includes(k)) {
    if (l.disc === undefined) l.disc = discOf(l.mrp, l.price);
    linkPrice(l, k);
    ['mrp', 'disc', 'price'].filter(x => x !== k).forEach(x => { const e = $('#peL_' + x + '_' + i); if (e) e.value = l[x] || ''; });
  }
  peLive();
};
A.peCat = (i, v) => { const l = PE.lines[i]; if (l) l.category = v; };
A.peRecent = () => {
  const cost = can('canViewCostPrice'), recent = [...S.purchases].sort((a, b) => b.ts - a.ts).slice(0, 30);
  modal('📜 Recent purchases', `<div class="scroll-x"><table class="tbl"><thead><tr><th>Date</th><th>Supplier</th><th>Bill no</th><th>Items</th><th>Total</th><th>Paid</th><th>Due</th><th></th></tr></thead><tbody>${recent.map(p => `<tr><td>${esc(p.date)}</td><td>${esc(p.supplierName)}</td><td>${esc(p.billNo)}</td><td class="text-xs">${cost ? p.lines.map(l => `${esc(l.name)} ${esc(lineLbl(l, itemOf(l)))}×${l.qty}`).join(', ') : sum(p.lines, l => l.qty) + ' pcs'}</td><td>${money(p.total)}</td><td>${money(p.paid)} <span class="text-xs text-slate-400">${esc(p.payMode)}</span></td><td class="${num(p.total) - num(p.paid) > 0 ? 'text-red-600' : ''}">${money(num(p.total) - num(p.paid))}</td><td><button class="${BG}" title="Print barcode labels" onclick="A.closeModal();A.peBcOf('${p.id}')">🏷</button> ${isOwner() ? editBtn(`A.peEdit('${p.id}')`) + delBtn(`A.peDel('${p.id}')`) : ''}</td></tr>`).join('') || '<tr><td colspan="8" class="text-center py-6 text-slate-400">No purchases yet</td></tr>'}</tbody></table></div>`, true);
};
A.peSave = () => run(async () => {
  const sup = S.suppliers.find(s => s.id === PE.supplier); if (!sup) throw new Error('Select a supplier');
  const ls = PE.lines.filter(l => l.itemId && l.qty > 0); if (!ls.length) throw new Error('Add at least one product');
  const c = peCalc(), P = PE.pay; if (c.paid > c.total + 0.001) throw new Error('Paid amount is more than the purchase total');
  const used = ['cash', 'upi', 'card'].filter(k => num(P[k]) > 0), payMode = used.length > 1 ? 'Split' : used.length ? { cash: 'Cash', upi: 'UPI', card: 'Card' }[used[0]] : 'Cash';
  const old = PE.editId ? S.purchases.find(x => x.id === PE.editId) : null; if (PE.editId && (!old || !isOwner())) throw new Error('The purchase being edited cannot be updated');
  const total = c.total, paid = c.paid, b = writeBatch(db), date = PE.date || today();
  const lines = ls.map(l => { const it = S.items.find(i => i.id === l.itemId); return { itemId: l.itemId, name: it.name, size: l.size, vlabel: vLabel(it, l.size), qty: l.qty, free: num(l.free), cost: num(l.cost), mrp: num(l.mrp), price: num(l.price), gst: num(it.gst), hsn: it.hsn || '' }; });
  b.set(old ? sdoc('purchases', old.id) : doc(scol('purchases')), { supplierId: sup.id, supplierName: sup.name, supplierGstin: sup.gstin || '', billNo: PE.billNo.trim(), lines, total, paid, payMode, payments: { cash: num(P.cash), upi: num(P.upi), card: num(P.card) }, note: PE.note.trim(), date, ts: old ? old.ts : Date.now(), by: old?.by || S.user.name, ...(old ? { editedAt: Date.now() } : {}) });
  const agg = {}; ls.forEach(l => { const k = l.itemId + '|' + l.size; agg[k] = agg[k] || { itemId: l.itemId, size: l.size, qty: 0, cost: 0, mrp: 0, price: 0 }; agg[k].qty += l.qty; if (l.cost > 0) agg[k].cost = l.cost; if (l.mrp > 0) agg[k].mrp = l.mrp; if (l.price > 0) agg[k].price = l.price; });
  const byItem = {};
  Object.values(agg).forEach(a => { (byItem[a.itemId] = byItem[a.itemId] || []).push(a); });
  applyStock(b, lineQtyMap(ls, old ? lineQtyMap(old.lines, {}, -1) : {}));
  const catUpd = {}; ls.forEach(l => { const it = S.items.find(i => i.id === l.itemId); if (l.category !== undefined && l.category !== (it.category || '') && can('canCreateEditStock')) catUpd[l.itemId] = l.category; });
  Object.entries(byItem).forEach(([iid, arr]) => {                  // edited purchase / MRP / sale price become the item (or variant) prices
    const it = S.items.find(i => i.id === iid), upd = {}; let vs = null;
    arr.forEach(a => { if (vOf(it, a.size)) { vs = vs || variantsOf(it).map(v => ({ ...v })); const v = vs.find(v => v.id === a.size); if (a.cost > 0) v.cost = a.cost; if (a.mrp > 0) v.mrp = a.mrp; if (a.price > 0) v.price = a.price; } else { if (a.cost > 0) upd.cost = a.cost; if (a.mrp > 0) upd.mrp = a.mrp; if (a.price > 0) upd.price = a.price; } });
    if (vs) upd.variants = vs; if (catUpd[iid] !== undefined) { upd.category = catUpd[iid]; if (mirrored(it)) b.update(sdoc('store_items', iid), { category: catUpd[iid] }); }
    if (Object.keys(upd).length) b.update(sdoc('items', iid), upd);
  });
  const bal = { [sup.id]: total - paid };
  if (old && S.suppliers.some(x => x.id === old.supplierId)) bal[old.supplierId] = num(bal[old.supplierId]) - (num(old.total) - num(old.paid));
  Object.entries(bal).forEach(([id, d]) => { if (d) b.update(sdoc('suppliers', id), { balance: increment(d) }); });
  await b.commit();
  A.peRows = purRows(lines); Object.assign(PE, { editId: '', date: today(), billNo: '', lines: [], pay: { cash: 0, upi: 0, card: 0 }, note: '', q: '' });
  modal('✅ Purchase saved', `<div class="text-center space-y-3"><div class="text-2xl font-bold text-emerald-700">${money(total)}</div><div class="text-sm text-slate-600">Stock updated • ${old ? 'Purchase updated' : 'Supplier due +' + money(total - paid)}</div><div class="flex flex-wrap gap-2 justify-center"><button class="${BP}" onclick="A.closeModal();A.pbcOpen(A.peRows)">🏷 Print Barcode Labels</button>${total - paid > 0 ? `<button class="${BGR}" onclick="A.supPayForm('${sup.id}',${Math.round((total - paid) * 100) / 100})">📲 Pay supplier now</button>` : ''}<button class="${BG}" onclick="A.closeModal()">Done</button></div></div>`);
  if (S.page === 'purchase') setTimeout(renderPage, 50);
});
function purRows(lines) {
  const m = {};
  lines.forEach(l => { const it = S.items.find(x => x.id === l.itemId); if (!it) return; const isV = !!vOf(it, l.size), k = l.itemId + '|' + l.size; m[k] = m[k] || { itemId: it.id, vkey: isV ? l.size : '', size: isV ? '' : l.size, copies: 0 }; m[k].copies += l.qty; });
  return Object.values(m);
}
A.peRows = [];
A.peBcNow = () => { const rows = purRows(PE.lines.filter(l => l.itemId && l.qty > 0)); if (!rows.length) return toast('Add the purchased products first', 'err'); A.pbcOpen(rows); };
A.peBcOf = id => { const p = S.purchases.find(x => x.id === id); if (p) A.pbcOpen(purRows(p.lines)); };

/* ---------- barcode print dialog: only the purchased products, ± copies, on/off, template → live preview → Print ---------- */
const PB = { rows: [] };
function pbRowsHTML() {
  if (!PB.rows.length) return '<div class="text-sm text-slate-400 p-3">No products.</div>';
  return `<table class="tbl text-xs"><thead><tr><th>Print</th><th>Product</th><th>Barcode</th><th>Copies</th></tr></thead><tbody>${PB.rows.map((r, i) => { const d = bcData(r); if (!d) return '';
    return `<tr class="${r.on ? '' : 'opacity-50'}"><td><input type="checkbox" ${r.on ? 'checked' : ''} onchange="A.pbOn(${i},this.checked)"></td><td><div class="font-semibold">${esc(d.name)}</div><div class="text-[10px] text-slate-500">${esc(d.variant)} ${money(d.price)}</div></td><td class="font-mono">${esc(d.code)}</td><td class="whitespace-nowrap"><button class="${BG} !px-2 !py-0" onclick="A.pbQty(${i},-1)">−</button> <input type="number" min="0" max="500" value="${r.copies}" class="border rounded w-14 text-center py-0.5" oninput="A.pbSet(${i},this.value)"> <button class="${BG} !px-2 !py-0" onclick="A.pbQty(${i},1)">+</button></td></tr>`; }).join('')}</tbody></table>`;
}
function pbCtlHTML() {
  const B = bcState(), inp = `${IN} !py-1.5`, F = B.fields, nf = (k, l, v) => `<div><label class="${LBL}">${l}</label><input type="number" min="0" step="0.5" class="${inp}" value="${v}" oninput="A.pbT('${k}',this.value)"></div>`;
  return `<div class="grid grid-cols-2 gap-2"><div><label class="${LBL}">Print Mode</label><select class="${inp}" onchange="A.pbT('mode',this.value,1)"><option value="die" ${B.mode === 'die' ? 'selected' : ''}>Die-Cut Sticker (roll)</option><option value="a4" ${B.mode === 'a4' ? 'selected' : ''}>A4 Sticker Sheet</option></select></div>
    <div><label class="${LBL}">Barcode Template / Size</label><select class="${inp}" onchange="A.pbT('size',this.value,1)">${Object.entries(BC_SIZES).map(([k, s]) => `<option value="${k}" ${B.size === k ? 'selected' : ''}>${s.label}</option>`).join('')}</select></div>
    ${B.size === 'custom' ? `${nf('cw', 'Width (mm)', B.cw)}${nf('ch', 'Height (mm)', B.ch)}` : ''}
    ${B.mode === 'die' ? `<div class="col-span-2"><label class="${LBL}">Stickers per row</label><div class="flex flex-wrap gap-1">${[1, 2, 3, 4].map(n => `<button class="sz ${num(B.cols) === n ? 'sel' : ''}" onclick="A.pbT('cols',${n},1)">${n}-Up</button>`).join('')}</div></div>` : `${nf('a4cols', 'Columns', B.a4cols)}${nf('skip', 'Skip first N stickers', B.skip)}`}</div>
    <div class="mt-2 grid grid-cols-3 gap-x-2 gap-y-0.5 text-xs">${BC_FIELDS.map(([k, l]) => `<label class="flex items-center gap-1"><input type="checkbox" ${F[k] ? 'checked' : ''} onchange="A.bcField('${k}',this.checked)"> ${l}</label>`).join('')}</div>${bcTuneHTML()}`;
}
function pbSync() { bcState().lines = PB.rows.filter(r => r.on && r.copies > 0).map(r => ({ itemId: r.itemId, vkey: r.vkey, size: r.size, copies: r.copies })); bcRefresh(); }
A.pbcOpen = rows => {
  if (!featOn('barcode')) return upgradeNotice('barcode');
  if (!rows || !rows.length) return toast('No products to print', 'err');
  PB.rows = rows.map(r => ({ itemId: r.itemId, vkey: r.vkey || '', size: r.size || '', copies: Math.max(1, r.copies || 1), on: true }));
  modal('🏷 Print barcodes — purchased products', `<div class="grid md:grid-cols-5 gap-3"><div class="md:col-span-2 space-y-3"><div id="pbRows" class="max-h-[34vh] overflow-auto border rounded-lg">${pbRowsHTML()}</div><div id="pbCtl">${pbCtlHTML()}</div></div>
    <div class="md:col-span-3"><div class="flex flex-wrap items-center justify-between gap-2 mb-1"><div class="font-semibold text-sm">👁 Live preview <span class="text-xs font-normal text-slate-500">(changes when you pick a template)</span></div><div id="bcInfo" class="text-xs text-slate-500 text-right"></div></div><div id="bcPrev" class="bg-slate-200 rounded-lg p-3 overflow-auto max-h-[52vh]"></div>
    <div class="flex flex-wrap justify-end gap-2 mt-2"><button class="${BG}" onclick="A.bcSaveDefault()">💾 Save template as default</button><button class="${BG}" onclick="A.closeModal()">Close</button><button class="${BP} px-6" onclick="A.pbPrint()">🖨 Print</button></div></div></div>`, true);
  setTimeout(pbSync, 60);
};
const pbRowsRefresh = () => { const e = $('#pbRows'); if (e) e.innerHTML = pbRowsHTML(); };
A.pbOn = (i, v) => { PB.rows[i].on = !!v; pbRowsRefresh(); pbSync(); };
A.pbQty = (i, d) => { PB.rows[i].copies = Math.max(0, Math.min(500, PB.rows[i].copies + d)); pbRowsRefresh(); pbSync(); };
A.pbSet = (i, v) => { PB.rows[i].copies = Math.max(0, Math.min(500, Math.floor(num(v)))); pbSync(); };
A.pbT = (k, v, re) => { A.bcSet(k, v, false); if (re) { const e = $('#pbCtl'); if (e) e.innerHTML = pbCtlHTML(); } pbSync(); };
A.pbPrint = () => { pbSync(); A.bcPrint(); };

/* ===================== 15. CUSTOMER DUE ===================== */
PAGES.due = () => {
  const q = S.dueQ.toLowerCase(), l = S.customers.filter(c => !q || (c.name + c.phone).toLowerCase().includes(q)).sort((a, b) => num(b.due) - num(a.due));
  const html = title('Customer Due (বাকি খাতা)', `<button class="${BP}" onclick="A.custForm(false)">+ Customer</button>${ioButtons('customers')}`) +
    card(`<div class="flex flex-wrap items-center gap-3 mb-3"><input class="${IN} md:w-72" placeholder="Search customer" value="${esc(S.dueQ)}" oninput="A.dueQ(this.value)"><div class="text-sm">Total due: <b class="text-red-600">${money(sum(S.customers, c => c.due))}</b></div></div>
    <div class="scroll-x"><table class="tbl"><thead><tr><th>Customer</th><th>Phone</th><th>Due (বাকি)</th><th></th></tr></thead><tbody id="dueBody">${dueRows(l)}</tbody></table></div>`);
  return { html };
};
function dueRows(l) {
  return l.map(c => `<tr><td><b>${esc(c.name)}</b><div class="text-xs text-slate-500">${esc(c.address)}</div></td><td>${esc(c.phone)}</td><td class="${num(c.due) > 0 ? 'text-red-600 font-bold' : ''}">${money(c.due)}</td><td class="whitespace-nowrap">${can('canCollectDue') && num(c.due) > 0 ? `<button class="${BGR}" onclick="A.collectForm('${c.id}')">Collect</button> ` : ''}${num(c.due) > 0 && c.phone ? `<button class="${BGR}" onclick="A.waReminder('${c.id}')">💬 WhatsApp Reminder</button> ` : ''}<button class="${BG}" onclick="A.custHist('${c.id}')">History</button> <button class="${BG}" title="Edit" onclick="A.partyEdit('customers','${c.id}')" ${canImport('customers') ? '' : 'hidden'}>✏️</button>${can('canDeleteRecords') ? ` <button class="${BR}" onclick="A.del('customers','${c.id}')">🗑</button>` : ''}</td></tr>`).join('') || '<tr><td colspan="4" class="text-center text-slate-400 py-6">No customers</td></tr>';
}
A.dueQ = v => { S.dueQ = v; const q = v.toLowerCase(); $('#dueBody').innerHTML = dueRows(S.customers.filter(c => !q || (c.name + c.phone).toLowerCase().includes(q)).sort((a, b) => num(b.due) - num(a.due))); };
A.collectForm = id => { const c = S.customers.find(x => x.id === id); modal('Collect Due — ' + esc(c.name), `<div class="space-y-3"><div class="text-sm">Pending: <b class="text-red-600">${money(c.due)}</b></div><div><label class="${LBL}">Amount ₹ (partial or full)</label><input id="cd_a" type="number" class="${IN}" value="${num(c.due)}"></div><div><label class="${LBL}">Mode</label><select id="cd_m" class="${IN}"><option>Cash</option><option>UPI</option><option>Card</option></select></div><div><label class="${LBL}">Payment date</label><input id="cd_d" type="date" class="${IN}" value="${today()}"></div><div><button class="${BG}" onclick="A.custHist('${id}')">🕘 Payment History</button></div></div><div class="flex justify-end gap-2 mt-4"><button class="${BG}" onclick="A.closeModal()">Cancel</button><button class="${BGR}" onclick="A.collectSave('${id}')">Collect</button></div>`); };
A.collectSave = id => run(async () => {
  if (!can('canCollectDue')) throw new Error('No permission'); const c = S.customers.find(x => x.id === id), a = num(val('cd_a'));
  if (a <= 0 || a > num(c.due)) throw new Error('Amount must be between 1 and ' + c.due);
  const b = writeBatch(db); const dt = val('cd_d') || today(); b.set(doc(scol('dues_payments')), { customerId: id, name: c.name, amount: a, mode: val('cd_m'), date: dt, ts: dt === today() ? Date.now() : new Date(dt + 'T12:00:00').getTime(), by: S.user.name }); b.update(sdoc('customers', id), { due: increment(-a) }); await b.commit(); closeModal(); toast('Collected ' + money(a));
});
A.custHist = id => {
  const c = S.customers.find(x => x.id === id); if (!c) return; PAYCTX = null;
  const e = [...S.sales.filter(s => s.customerId === id).map(s => ({ ts: s.ts, t: 'Bill ' + s.no + ' (' + money(s.total) + ')', due: num(s.payments?.due), paid: 0 })), ...S.duePays.filter(p => p.customerId === id).map(p => ({ ts: p.ts, id: p.id, date: p.date, t: 'Payment received (' + p.mode + ')', due: 0, paid: p.amount }))].sort((a, b) => b.ts - a.ts);
  modal('History — ' + esc(c.name), `<div class="flex flex-wrap items-center justify-between gap-2 mb-2"><div class="text-sm">Current due: <b class="${num(c.due) > 0 ? 'text-red-600' : 'text-emerald-700'}">${money(c.due)}</b></div>${isOwner() ? `<button class="${BR} !py-1" onclick="A.payDelDate('due','${id}')">🗓 Delete payments by date</button>` : ''}</div><div class="scroll-x"><table class="tbl"><thead><tr><th>Date</th><th>Details</th><th>Due added</th><th>Paid</th><th></th></tr></thead><tbody>${e.map(x => `<tr><td>${x.date ? esc(x.date) : fdt(x.ts)}</td><td>${esc(x.t)}</td><td class="text-red-600">${x.due ? money(x.due) : ''}</td><td class="text-emerald-600">${x.paid ? money(x.paid) : ''}</td><td class="whitespace-nowrap">${x.id && isOwner() ? `<button class="${BG} !py-0.5" title="Edit payment" onclick="A.payEditH('due','${x.id}','${id}')">✏️</button> <button class="${BR} !py-0.5" title="Delete payment" onclick="A.payDelH('due','${x.id}','${id}')">🗑</button>` : ''}</td></tr>`).join('') || '<tr><td colspan="5" class="text-center py-4 text-slate-400">No history</td></tr>'}</tbody></table></div>`, true);
};

/* ===================== 16. EXPENSES & CASHBOOK (page code is in the NEW FEATURES section) ===================== */
A.expTab = t => { S.expTab = t; renderPage(); };
A.cashDate = d => { S.cashDate = d || today(); renderPage(); };
A.openingForm = () => modal('Opening Cash — ' + S.cashDate, `<label class="${LBL}">Opening cash ₹</label><input id="oc" type="number" class="${IN}" value="${openingCash(S.cashDate)}"><div class="flex justify-end gap-2 mt-4"><button class="${BG}" onclick="A.closeModal()">Cancel</button><button class="${BP}" onclick="A.openingSave()">Save</button></div>`);
A.openingSave = () => run(async () => { await setDoc(sdoc('cash', S.cashDate), { opening: num(val('oc')) }); closeModal(); toast('Saved'); });

/* ===================== 17. REPORTS ===================== */
function reportData() {
  const { tab, from, to } = S.rep, inR = d => d >= from && d <= to, prof = can('canViewProfit');
  if (tab === 'sales') { const l = S.sales.filter(s => inR(s.date)).sort((a, b) => a.ts - b.ts); return { head: ['Date', 'Bill', 'Customer', 'Source', 'Total', 'Cash', 'UPI', 'Card', 'Due', ...(prof ? ['Profit'] : [])], rows: l.map(s => [s.date, s.no, s.customerName, s.source, num(s.total), num(s.payments?.cash), num(s.payments?.upi), num(s.payments?.card), num(s.payments?.due), ...(prof ? [num(s.profit)] : [])]), foot: ['', '', '', 'TOTAL', sum(l, s => s.total), sum(l, s => s.payments?.cash), sum(l, s => s.payments?.upi), sum(l, s => s.payments?.card), sum(l, s => s.payments?.due), ...(prof ? [sum(l, s => s.profit)] : [])] }; }
  if (tab === 'pl') { const sl = S.sales.filter(s => inR(s.date)), rt = S.returns.filter(r => inR(r.date)), ex = S.expenses.filter(e => inR(e.date)); const rev = sum(sl, s => s.total) - sum(rt, r => r.refund), gp = sum(sl, s => s.profit) + sum(rt, r => r.profit), exp = sum(ex, e => e.amount); return { head: ['Particular', 'Amount ₹'], rows: [['Gross Sales', sum(sl, s => s.total)], ['Less: Returns/Refunds', -sum(rt, r => r.refund)], ['Net Revenue', rev], ['Cost of goods + tax adj. (Revenue − Gross Profit)', rev - gp], ['Gross Profit (excl. GST)', gp], ['Expenses', -exp]], foot: ['NET PROFIT', gp - exp] }; }
  if (tab === 'pur') { const l = S.purchases.filter(p => inR(p.date)).sort((a, b) => a.ts - b.ts); return { head: ['Date', 'Supplier', 'Bill No', 'Pieces', 'Total', 'Paid', 'Due'], rows: l.map(p => [p.date, p.supplierName, p.billNo || '', sum(p.lines, x => x.qty), num(p.total), num(p.paid), num(p.total) - num(p.paid)]), foot: ['', '', '', 'TOTAL', sum(l, p => p.total), sum(l, p => p.paid), sum(l, p => num(p.total) - num(p.paid))] }; }
  if (tab === 'stock') { const sv = (i, f) => sum(keysOf(i), k => num(i.sizeStock?.[k]) * f(i, k)); const l = S.items.map(i => [i.name, i.sku, stockOf(i), num(i.cost), sv(i, costOf), sv(i, priceOf)]); return { head: ['Item', 'Barcode', 'Stock', 'Cost', 'Value @Cost', 'Value @Price'], rows: l, foot: ['TOTAL', '', sum(l, r => r[2]), '', sum(l, r => r[4]), sum(l, r => r[5])] }; }
  if (tab === 'exp') { const l = S.expenses.filter(e => inR(e.date)).sort((a, b) => a.ts - b.ts); return { head: ['Date', 'Title', 'Category', 'Mode', 'Amount'], rows: l.map(e => [e.date, e.title, e.category, e.mode, num(e.amount)]), foot: ['', '', '', 'TOTAL', sum(l, e => e.amount)] }; }
  const l = S.orders.filter(o => o.status === 'Delivered' && inR(o.deliveredDate || '')).sort((a, b) => a.deliveredAt - b.deliveredAt);
  return { head: ['Date', 'Order', 'Delivery Boy', 'Customer', 'Mode', 'Order Total', 'Collected'], rows: l.map(o => [o.deliveredDate, o.no, boyName(o.assignedDeliveryBoyId) || '-', o.customer?.name, o.payMode, num(o.total), num(o.collected)]), foot: ['', '', '', '', 'TOTAL', sum(l, o => o.total), sum(l, o => o.collected)] };
}
PAGES.reports = () => {
  const tabs = [['sales', 'Sales', true], ['pl', 'Profit & Loss', can('canViewProfit')], ['stock', 'Stock Valuation', can('canViewCostPrice')], ['exp', 'Expenses', true], ['pur', 'Purchases', can('canViewSuppliers')], ['del', 'Delivery Collection', true]].filter(t => t[2]);
  if (!tabs.find(t => t[0] === S.rep.tab)) S.rep.tab = 'sales';
  const r = reportData(), noRange = S.rep.tab === 'stock';
  const f = v => typeof v === 'number' ? (Math.abs(v) < 1e9 ? v.toLocaleString('en-IN', { maximumFractionDigits: 2 }) : v) : esc(v);
  const html = title('Reports', `${can('canExportData') ? `<button class="${BG}" onclick="A.repCsv()">⬇ CSV / Excel</button>` : ''}<button class="${BG}" onclick="A.repPrint()">🖨 PDF / Print</button>`) +
    card(`<div class="flex flex-wrap gap-1 mb-3">${tabs.map(t => `<button class="sz ${S.rep.tab === t[0] ? 'sel' : ''} !py-1.5" onclick="A.repTab('${t[0]}')">${t[1]}</button>`).join('')}</div>
    ${noRange ? '' : `<div class="flex flex-wrap gap-2 mb-3 items-end"><div><label class="${LBL}">From</label><input type="date" class="${IN}" value="${S.rep.from}" onchange="A.repRange('from',this.value)"></div><div><label class="${LBL}">To</label><input type="date" class="${IN}" value="${S.rep.to}" onchange="A.repRange('to',this.value)"></div></div>`}
    <div class="scroll-x"><table class="tbl"><thead><tr>${r.head.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${r.rows.map(x => `<tr>${x.map(c => `<td>${f(c)}</td>`).join('')}</tr>`).join('') || `<tr><td colspan="${r.head.length}" class="text-center py-6 text-slate-400">No data</td></tr>`}</tbody><tfoot><tr class="font-bold bg-slate-50">${r.foot.map(c => `<td class="px-2.5 py-2">${f(c)}</td>`).join('')}</tr></tfoot></table></div>`);
  return { html };
};
A.repTab = t => { S.rep.tab = t; renderPage(); };
A.repRange = (k, v) => { S.rep[k] = v; renderPage(); };
A.repCsv = () => { if (!can('canExportData')) return toast('No export permission', 'err'); const r = reportData(); csvDownload('report-' + S.rep.tab + '-' + today(), r.head, [...r.rows, r.foot]); };
A.repPrint = () => { const r = reportData(); printHTML(`<div class="inv inv-a4"><h2>${esc(S.settings.storeName)} — ${esc(S.rep.tab.toUpperCase())} report</h2><div>${S.rep.from} to ${S.rep.to}</div><table><thead><tr>${r.head.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${r.rows.map(x => `<tr>${x.map(c => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}<tr>${r.foot.map(c => `<th>${esc(c)}</th>`).join('')}</tr></tbody></table></div>`, 'a4'); };

/* ===================== 18. USERS & PERMISSIONS ===================== */
PAGES.users = () => {
  const o = isOwner(), l = S.users.filter(u => S.userF === 'all' || u.role === S.userF);
  const html = title('Staff Management', o ? `<button class="${BP}" onclick="A.userForm()">+ Add User</button>` : '') + (o ? staffLinkCard() : '<div class="text-sm text-amber-600 mb-2">View only — only the owner can change users.</div>') +
    card(`<div class="flex gap-1 mb-3">${['all', ...ROLES].map(r => `<button class="sz ${S.userF === r ? 'sel' : ''}" onclick="A.userF('${r}')">${r === 'all' ? 'All' : r}</button>`).join('')}</div><div class="scroll-x"><table class="tbl"><thead><tr><th>Name</th><th>Login ID</th><th>Role</th><th>Status</th><th></th></tr></thead><tbody>${l.map(u => `<tr><td><b>${esc(u.name)}</b><div class="text-xs text-slate-500">${esc(u.phone)}</div></td><td>${esc(u.loginId)}</td><td>${esc(u.role)}</td><td><span class="chip ${u.active ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-200 text-slate-600'}">${u.active ? 'Active' : 'Inactive'}</span></td>
    <td class="whitespace-nowrap">${o ? `<button class="${BG}" onclick="A.userForm('${u.id}')">Edit</button> <button class="${BG}" onclick="A.userToggle('${u.id}')">${u.active ? 'Deactivate' : 'Activate'}</button> <button class="${BG}" onclick="A.pwForm('${u.id}')">Reset PW</button> <button class="${BR}" onclick="A.userDel('${u.id}')">🗑</button>` : ''}</td></tr>`).join('') || '<tr><td colspan="5" class="text-center py-6 text-slate-400">No users</td></tr>'}</tbody></table></div>`);
  return { html };
};
A.userF = r => { S.userF = r; renderPage(); };
const permBox = (list, p) => list.map(([k, l]) => `<label class="flex items-center gap-2 text-sm py-0.5"><input type="checkbox" id="pm_${k}" ${p[k] ? 'checked' : ''}> ${l}</label>`).join('');
A.userForm = (id, role) => {
  if (!isOwner()) return toast('Owner only', 'err');
  const u = id ? S.users.find(x => x.id === id) : { name: '', loginId: '', phone: '', role: role || 'Staff', active: true, permissions: preset(role || 'Staff') };
  modal(id ? 'Edit User' : 'Add User', `<div class="grid grid-cols-2 gap-3"><div class="col-span-2"><label class="${LBL}">Full Name *</label><input id="u_n" class="${IN}" value="${esc(u.name)}"></div>
  <div><label class="${LBL}">Phone Number (Login ID) *</label><input id="u_l" class="${IN}" value="${esc(u.loginId)}" ${id ? 'disabled' : ''} placeholder="e.g. rahul or 98xxxxxx"></div><div><label class="${LBL}">Phone</label><input id="u_p" class="${IN}" value="${esc(u.phone)}"></div>
  ${id ? '' : `<div><label class="${LBL}">Password * (min 6)</label><input id="u_pw" type="text" class="${IN}" value="${genPw()}"></div>`}
  <div><label class="${LBL}">Role</label><select id="u_r" class="${IN}" onchange="A.applyPreset(this.value)">${(featOn('staff') ? ROLES : ['Delivery Boy']).map(r => `<option ${u.role === r ? 'selected' : ''}>${r}</option>`).join('')}</select></div>
  <div class="flex items-end"><label class="flex items-center gap-2 text-sm font-semibold"><input id="u_a" type="checkbox" ${u.active ? 'checked' : ''}> Active</label></div>
  <div class="col-span-2"><label class="${LBL}">🛵 Delivery fee per delivered parcel ₹ (Delivery Boy only)</label><input id="u_fee" type="number" class="${IN}" value="${num(u.perParcel)}" placeholder="e.g. 20"></div></div>
  <div id="permBox" class="mt-4 grid md:grid-cols-3 gap-4 text-sm"><div><div class="font-bold mb-1">👁 Can see</div>${permBox(VIEW_PERMS, u.permissions)}</div><div><div class="font-bold mb-1">🔒 Sensitive data</div>${permBox(SEE_PERMS, u.permissions)}</div><div><div class="font-bold mb-1">✍ Can do</div>${permBox(DO_PERMS, u.permissions)}</div></div>
  <p class="text-xs text-slate-500 mt-2">Delivery Boy role is always limited to their own assigned orders (no cost, profit, stock, supplier or expense access).</p>
  <div class="flex justify-end gap-2 mt-4"><button class="${BG}" onclick="A.closeModal()">Cancel</button><button class="${BP}" onclick="A.userSave('${id || ''}')">Save</button></div>`, true);
};
A.applyPreset = r => { const p = preset(r); ALL_KEYS.forEach(k => { const e = $('#pm_' + k); if (e) e.checked = !!p[k]; }); };
async function createAuthAccount(loginId, ver, pw) {
  let sec; try { sec = getApp('secondary'); } catch (e) { sec = initializeApp(firebaseConfig, 'secondary'); }
  const a = getAuth(sec), cred = await createUserWithEmailAndPassword(a, `${loginId}.${ver}@${STAFF_DOMAIN}`, pw);
  await signOut(a); return cred.user.uid;
}
A.userSave = id => run(async () => {
  if (!isOwner()) throw new Error('Owner only');
  const name = val('u_n').trim(); if (!name) throw new Error('Name required');
  if (val('u_r') !== 'Delivery Boy') { if (!featOn('staff')) throw new Error('Multi-Staff Management is not included in your plan'); if (!id && overLimit('maxStaff', S.users.filter(x => x.role !== 'Delivery Boy').length)) throw new Error(limitMsg('staff')); }
  const permissions = {}; ALL_KEYS.forEach(k => permissions[k] = chk('pm_' + k));
  const d = { name, phone: val('u_p').trim() || val('u_l').trim(), role: val('u_r'), active: chk('u_a'), permissions, perParcel: num(val('u_fee')) };
  if (id) {
    const u = S.users.find(x => x.id === id), b = writeBatch(db);
    b.update(sdoc('users', id), d); b.update(doc(db, 'login_index', u.loginId), { active: d.active }); await b.commit();
  } else {
    const lid = val('u_l').trim().toLowerCase().replace(/[^a-z0-9._-]/g, ''), pw = val('u_pw');
    if (!lid) throw new Error('Login ID required (letters, numbers, . _ -)'); if (pw.length < 6) throw new Error('Password must be at least 6 characters');
    if ((await getDoc(doc(db, 'login_index', lid))).exists()) throw new Error('Login ID already exists');
    const authUid = await createAuthAccount(lid, 1, pw), uref = doc(scol('users')), b = writeBatch(db);
    b.set(uref, { ...d, loginId: lid, authUid, ver: 1, createdAt: Date.now() }); b.set(doc(db, 'uid_map', authUid), { userId: uref.id, storeId: SID }); b.set(doc(db, 'login_index', lid), { userId: uref.id, storeId: SID, ver: 1, active: d.active });
    await b.commit();
  }
  closeModal(); toast('User saved');
});
A.userToggle = id => run(async () => { const u = S.users.find(x => x.id === id), b = writeBatch(db); b.update(sdoc('users', id), { active: !u.active }); b.update(doc(db, 'login_index', u.loginId), { active: !u.active }); await b.commit(); toast(u.active ? 'Deactivated' : 'Activated'); });
A.pwForm = id => modal('Reset Password', `<label class="${LBL}">New password (min 6)</label><input id="np" class="${IN}"><div class="flex justify-end gap-2 mt-4"><button class="${BG}" onclick="A.closeModal()">Cancel</button><button class="${BP}" onclick="A.pwSave('${id}')">Reset</button></div>`);
A.pwSave = id => run(async () => {
  const pw = val('np'); if (pw.length < 6) throw new Error('Min 6 characters');
  const u = S.users.find(x => x.id === id), ver = num(u.ver) + 1, authUid = await createAuthAccount(u.loginId, ver, pw), b = writeBatch(db);
  b.set(doc(db, 'uid_map', authUid), { userId: id, storeId: SID }); b.delete(doc(db, 'uid_map', u.authUid)); b.update(sdoc('users', id), { authUid, ver }); b.update(doc(db, 'login_index', u.loginId), { ver });
  await b.commit(); closeModal(); toast('Password reset. Old password no longer works.');
});
A.userDel = id => { if (!confirm('Delete this user? They will lose access immediately.')) return; run(async () => { const u = S.users.find(x => x.id === id), b = writeBatch(db); b.delete(sdoc('users', id)); b.delete(doc(db, 'uid_map', u.authUid)); b.delete(doc(db, 'login_index', u.loginId)); await b.commit(); toast('User deleted'); }); };

/* ===================== 19. STORE SETTINGS & BACKUP ===================== */
PAGES.settings = () => {
  const s = S.settings, f = (id, l, v, t = 'text') => `<div><label class="${LBL}">${l}</label><input id="${id}" type="${t}" class="${IN}" value="${esc(v)}"></div>`;
  return {
    html: title('Store Settings & Client Handover') + linksCard() + licenseCard() + card(`<div class="grid md:grid-cols-2 gap-3">
    ${f('s_name', 'Store Name', s.storeName)}${f('s_tag', 'Tagline', s.tagline)}${f('s_addr', 'Address', s.address)}${f('s_ph', 'Phone', s.phone)}${f('s_em', 'Email', s.email)}${f('s_gst', 'GSTIN / License No.', s.gstin)}
    ${f('s_dc', 'Online Delivery Charge ₹', s.deliveryCharge, 'number')}${f('s_fd', 'Free Delivery above ₹ (0 = never)', s.freeDelivery, 'number')}${f('s_wa', 'WhatsApp number for orders (with country code)', s.whatsapp)}${f('s_ls', 'Low-stock alert threshold', s.lowStock, 'number')}${f('s_upi', 'UPI ID for the invoice QR (e.g. shop@upi) — leave empty for a plain amount QR', s.upiId)}
    <div class="md:col-span-2 rounded-xl border-2 border-indigo-200 bg-indigo-50 p-3"><label class="${LBL}">🏪 Business type</label><div class="font-semibold">${bizOf().icon} ${bizOf().name}</div><div class="text-xs text-slate-500">Set by your software provider — contact support to change it.</div><label class="flex items-center gap-2 text-xs mt-2"><input id="s_bizcats" type="checkbox"> Also add this business's starter categories</label></div>
    <div class="md:col-span-2 rounded-xl border-2 border-emerald-200 bg-emerald-50 p-3"><div class="font-semibold text-sm mb-1">📲 Your UPI payment (used on YOUR online store checkout &amp; by YOUR delivery boys)</div><div class="text-xs text-slate-600 mb-2">The UPI ID above is shown only to customers and delivery boys of this store. Add the name customers will see in their UPI app and, optionally, your own QR image.</div>
      <div class="grid md:grid-cols-2 gap-3">${f('s_upin', 'Merchant / display name shown in the UPI app', s.upiName || s.storeName)}<div><label class="${LBL}">Your QR code image (optional)</label><input id="s_upiq" type="file" accept="image/*" class="${IN}" onchange="A.upiQrPick(this)"><div id="s_upiqp" class="mt-1">${upiQrPrev(s.upiQr)}</div></div></div>
      <div class="grid md:grid-cols-2 gap-3 mt-3"><div><label class="${LBL}">Fallback UPI IDs (one per line — <i>upi@bank | Name</i>)</label><textarea id="s_upifb" rows="3" class="${IN}" placeholder="second@okaxis | My Shop&#10;third@ybl">${esc(s.upiFallback)}</textarea><div class="text-[11px] text-slate-500">Customers / delivery boys can switch to these if a payment is declined.</div></div>
      <div><label class="flex items-center gap-2 text-sm font-semibold"><input id="s_upifx" type="checkbox" ${s.upiFixedAmt ? 'checked' : ''}> Put the fixed amount inside the UPI link / QR</label><div class="text-[11px] text-slate-500">Keep OFF (recommended): many UPI apps show “Payment declined” for fixed-amount links to personal / new UPI IDs. The customer then types the amount.</div></div></div></div>
    <div class="md:col-span-2 rounded-xl border-2 border-sky-200 bg-sky-50 p-3"><div class="font-semibold text-sm mb-2">🏦 Bank details (printed on invoices &amp; sent with payment requests)</div><div class="grid md:grid-cols-2 gap-3">${f('s_bk_hold', 'Account holder name', s.bankHolder)}${f('s_bk_name', 'Bank &amp; branch', s.bankName)}${f('s_bk_acc', 'Account number', s.bankAcc)}${f('s_bk_ifsc', 'IFSC code', s.bankIfsc)}</div><label class="flex items-center gap-2 text-sm font-semibold mt-2"><input id="s_bk_show" type="checkbox" ${s.showBank ? 'checked' : ''}> Print bank details on invoices</label></div>
    <div class="md:col-span-2 rounded-xl border-2 border-amber-200 bg-amber-50 p-3"><div class="font-semibold text-sm mb-2">↩ Online-store returns</div><div class="flex flex-wrap items-center gap-4"><label class="flex items-center gap-2 text-sm font-semibold"><input id="s_ret" type="checkbox" ${s.returnsOn ? 'checked' : ''}> Allow customers to request returns (ON / OFF)</label><label class="text-sm">Return window (days after delivery) <input id="s_retd" type="number" min="1" class="border rounded w-20 px-2 py-1" value="${num(s.returnDays) || 7}"></label></div><div class="mt-2 flex flex-wrap gap-4"><label class="flex items-center gap-2 text-sm font-semibold"><input id="s_pdue" type="checkbox" ${s.prevDueOn !== false ? 'checked' : ''}> Print “Previous Due + Total Payable” on invoices</label><label class="flex items-center gap-2 text-sm font-semibold"><input id="s_inpos" type="checkbox" ${s.allowInactivePos ? 'checked' : ''}> Allow inactive products in POS</label></div><div class="mt-2"><label class="${LBL}">Return policy shown to customers</label><textarea id="s_retp" rows="2" class="${IN}">${esc(s.returnPolicy)}</textarea></div></div>
    <div><label class="${LBL}">Default invoice format</label><select id="s_fmt" class="${IN}">${paperOpts(s.invoiceFormat)}</select></div>
    <div class="flex items-end"><label class="flex items-center gap-2 text-sm font-semibold"><input id="s_pk" type="checkbox" ${s.pickup ? 'checked' : ''}> Allow Store Pickup</label></div>
  <div class="flex items-end"><label class="flex items-center gap-2 text-sm font-semibold"><input id="s_onpay" type="checkbox" ${s.onlinePayOn !== false ? 'checked' : ''}> Online Payment Enabled (UPI "Pay now" at checkout)</label></div>
  <div class="flex items-end"><label class="flex items-center gap-2 text-sm font-semibold"><input id="s_cod" type="checkbox" ${s.codOn !== false ? 'checked' : ''}> Cash on Delivery (COD) Enabled</label></div>
    <div class="md:col-span-2"><label class="${LBL}">Invoice Footer / Exchange Policy</label><textarea id="s_ft" rows="2" class="${IN}">${esc(s.footer)}</textarea></div></div>
    <div class="mt-4 flex justify-end"><button class="${BP}" onclick="A.setSave()">Save Settings</button></div>`, 'mb-4') +
      bannerSettingsCard() + gwSettingsOrLocked() + printSettingsCard() + card(`<div class="font-semibold mb-2">💾 Data Backup / Export</div><div class="flex flex-wrap gap-2"><button class="${BG}" onclick="A.backupJson()">⬇ Full Backup (JSON)</button><button class="${BG}" onclick="A.backupCsv('items')">Items CSV</button><button class="${BG}" onclick="A.backupCsv('sales')">Sales CSV</button><button class="${BG}" onclick="A.backupCsv('customers')">Customers CSV</button><button class="${BG}" onclick="A.backupCsv('expenses')">Expenses CSV</button></div><p class="text-xs text-slate-500 mt-2">Take a backup regularly and keep it safe (Google Drive / pen drive).</p>`)
  };
};
A.setSave = () => run(async () => {
  const d = { cfgTs: Date.now(), storeName: val('s_name').trim(), tagline: val('s_tag'), address: val('s_addr'), phone: val('s_ph'), email: val('s_em'), gstin: val('s_gst'), deliveryCharge: num(val('s_dc')), freeDelivery: num(val('s_fd')), whatsapp: val('s_wa').replace(/\D/g, ''), lowStock: num(val('s_ls')) || 5, invoiceFormat: val('s_fmt'), upiId: val('s_upi').trim(), upiName: val('s_upin').trim(), upiFallback: val('s_upifb').trim(), upiFixedAmt: chk('s_upifx'), upiQr: S.upiQrDraft !== undefined ? S.upiQrDraft : (S.settings.upiQr || ''), pickup: chk('s_pk'), footer: val('s_ft'), bizType: bizKey(), bankHolder: val('s_bk_hold').trim(), bankName: val('s_bk_name').trim(), bankAcc: val('s_bk_acc').trim(), bankIfsc: val('s_bk_ifsc').trim().toUpperCase(), showBank: chk('s_bk_show'), returnsOn: chk('s_ret'), returnDays: Math.max(1, num(val('s_retd')) || 7), returnPolicy: val('s_retp').trim(), prevDueOn: chk('s_pdue'), allowInactivePos: chk('s_inpos'), onlinePayOn: chk('s_onpay'), codOn: chk('s_cod') };
  if (d.upiId && !/^[A-Za-z0-9._\-]{2,}@[A-Za-z][A-Za-z0-9.\-]{1,}$/.test(d.upiId)) throw new Error('Enter a valid UPI ID, e.g. shop@upi');
  d.upiFallback.split(/[\n,;]+/).map(x => x.split('|')[0].trim()).filter(Boolean).forEach(x => { if (!/^[A-Za-z0-9._\-]{2,}@[A-Za-z][A-Za-z0-9.\-]{1,}$/.test(x)) throw new Error('Fallback UPI ID looks wrong: ' + x); });
  if (chk('s_bizcats')) d.categories = [...new Set([...(S.settings.categories || []), ...BIZ[d.bizType].cats])];
  await setDoc(sdoc('meta', 'settings'), d, { merge: true });
  await setDoc(sdoc('store_public', 'settings'), { storeName: d.storeName, tagline: d.tagline, address: d.address, phone: d.phone, deliveryCharge: d.deliveryCharge, freeDelivery: d.freeDelivery, pickup: d.pickup, whatsapp: d.whatsapp, returnsOn: d.returnsOn, returnDays: d.returnDays, returnPolicy: d.returnPolicy, bizType: d.bizType, upiId: d.upiId, upiName: d.upiName || d.storeName, upiQr: d.upiQr, upiFallback: d.upiFallback, upiFixedAmt: d.upiFixedAmt, onlinePayOn: d.onlinePayOn, codOn: d.codOn }, { merge: true });   // merge: banners saved from their own card are kept
  S.upiQrDraft = undefined; Object.assign(S.settings, d); cfgSaveStore(d); applyBiz();
  toast('Settings saved & store updated'); if (!d.onlinePayOn && !d.codOn) toast('⚠ Both payment methods are OFF — customers cannot place online orders', 'info');
});
const COLS = ['items', 'customers', 'suppliers', 'sales', 'returns', 'purchases', 'expenses', 'online_orders', 'dues_payments', 'supplier_payments', 'cash', 'stock_log', 'users'];
A.backupJson = () => run(async () => {
  const out = { exportedAt: new Date().toISOString(), settings: S.settings };
  for (const c of COLS) out[c] = (await getDocs(scol(c))).docs.map(d => ({ _id: d.id, ...d.data() }));
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(out, null, 1)], { type: 'application/json' })); a.download = 'store-backup-' + today() + '.json'; a.click(); toast('Backup downloaded');
});
A.backupCsv = k => {
  const rows = S[k] || []; if (!rows.length) return toast('No data', 'err');
  const keys = [...new Set(rows.flatMap(r => Object.keys(r)))].filter(x => x !== 'photo');
  csvDownload(k + '-' + today(), keys, rows.map(r => keys.map(x => typeof r[x] === 'object' && r[x] !== null ? JSON.stringify(r[x]) : r[x])));
};
A.closeModal = closeModal;

/* ===================== 20. DELIVERY BOY PORTAL ===================== */
function renderDelivery() {
  const t = today(), all = [...S.orders].sort((a, b) => (b.ts || 0) - (a.ts || 0));
  const active = all.filter(o => ['Confirmed', 'Out for Delivery', 'Pending'].includes(o.status)), done = all.filter(o => !['Confirmed', 'Out for Delivery', 'Pending'].includes(o.status));
  const dt = all.filter(o => o.status === 'Delivered' && o.deliveredDate === t);
  const maps = a => 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(a || '');
  const oc = o => `<div class="bg-white rounded-2xl shadow p-4"><div class="flex justify-between"><b>${esc(o.no)}</b><span class="chip ${stColor(o.status)}">${esc(o.status)}</span></div>
    <div class="mt-2"><div class="font-semibold">${esc(o.customer?.name)}</div><div class="text-sm text-slate-600">${esc(o.customer?.address)}${o.customer?.pin ? ' — PIN ' + esc(o.customer.pin) : ''}</div></div>
    <div class="mt-2 divide-y">${o.lines.map(x => `<div class="flex items-center gap-2 py-1"><div class="text-sm">${esc(x.name)} (${esc(x.vlabel || sizeLabel(x.size))}) × ${x.qty}</div></div>`).join('')}</div>
    <div class="mt-2 text-sm">Collect: ${o.upiPaid ? `<b class="text-lg text-emerald-700">₹0 — paid online ✔</b>${o.upiUtr ? ` <span class="text-xs text-slate-500">UTR ${esc(o.upiUtr)}</span>` : ''}` : `<b class="text-lg text-indigo-700">${o.payMode === 'Prepaid' ? '₹0 (prepaid)' : money(o.total)}</b> <span class="text-slate-500">(${o.payMode === 'Prepaid' ? 'online' : 'COD'})</span>`}${o.payMethod === 'upi' && !o.payVerified && o.payMode !== 'Prepaid' ? ' <span class="chip bg-amber-100 text-amber-700">customer says UPI paid — shop verifying</span>' : ''}</div>
    ${o.note ? `<div class="text-xs italic mt-1">“${esc(o.note)}”</div>` : ''}
    <div class="grid grid-cols-2 gap-2 mt-3"><a class="${BP} text-center py-3" href="tel:${esc(o.customer?.phone)}">📞 Call</a><a class="${BG} text-center py-3" target="_blank" href="${maps(o.customer?.address)}">📍 Map</a></div>
    ${o.status === 'Confirmed' || o.status === 'Pending' ? `<button class="${BP} w-full mt-2 py-3" onclick="A.dStart('${o.id}')">🛵 Start / Out for Delivery</button>` : ''}
    ${o.status === 'Out for Delivery' ? `${o.payMode === 'COD' && !o.upiPaid ? `<button class="${BG} w-full mt-2 py-3 !bg-emerald-50 !text-emerald-700 border border-emerald-300" onclick="A.dQr('${o.id}')">📲 Collect Online Payment (QR)</button>` : ''}<div class="text-xs text-slate-500 mt-2">🔐 The customer has the delivery OTP — ask for it when handing over.</div><div class="grid grid-cols-2 gap-2 mt-1"><button class="${BGR} py-3" onclick="A.dDone('${o.id}')">🔐 Enter OTP &amp; Deliver</button><button class="${BR} py-3" onclick="A.dFail('${o.id}')">✖ Failed / Return</button></div>` : ''}
    ${o.status === 'Delivered' ? `<div class="text-sm text-emerald-700 mt-2">Collected ${money(o.collected)} (${esc(o.payMode)})</div>` : ''}${o.deliveryNote ? `<div class="text-sm text-red-600 mt-1">${esc(o.deliveryNote)}</div>` : ''}</div>`;
  $('#app').innerHTML = `<div class="min-h-screen bg-slate-100 pb-10"><header class="bg-indigo-700 text-white px-4 py-3 flex justify-between items-center sticky top-0 z-30"><div><div class="font-bold">🛵 ${esc(S.user.name)}</div><div class="text-xs opacity-80">${esc(S.settings.storeName)} • Delivery</div></div><button class="${BTN} bg-white/20" onclick="A.logout()">Logout</button></header>
  <div class="p-3 max-w-xl mx-auto space-y-3"><div class="grid grid-cols-3 gap-2 text-center"><div class="bg-white rounded-xl p-3 shadow-sm"><div class="text-xl font-bold text-sky-600">${active.length}</div><div class="text-xs text-slate-500">Pending</div></div><div class="bg-white rounded-xl p-3 shadow-sm"><div class="text-xl font-bold text-emerald-600">${dt.length}</div><div class="text-xs text-slate-500">Delivered today</div></div><div class="bg-white rounded-xl p-3 shadow-sm"><div class="text-lg font-bold text-indigo-700">${money(sum(dt.filter(o => o.payMode === 'Cash'), o => o.collected))}</div><div class="text-xs text-slate-500">Cash today</div></div></div>
  ${dScanCard()}${dRetCard()}<h3 class="font-bold pt-2">Active Orders</h3>${active.map(oc).join('') || '<div class="text-center text-slate-400 py-6">No active orders</div>'}<h3 class="font-bold pt-2">History</h3>${done.slice(0, 30).map(oc).join('') || '<div class="text-center text-slate-400">—</div>'}</div></div>`;
}
A.dFail = id => modal('Failed / Returned', `<label class="${LBL}">Reason</label><textarea id="df_n" rows="3" class="${IN}" placeholder="Customer not reachable, refused, wrong address..."></textarea><div class="flex justify-end gap-2 mt-4"><button class="${BG}" onclick="A.closeModal()">Cancel</button><button class="${BR}" onclick="A.dFailSave('${id}')">Confirm</button></div>`);
A.dFailSave = id => run(async () => { await updateDoc(sdoc('online_orders', id), { status: 'Failed/Returned', deliveryNote: val('df_n'), updatedAt: Date.now() }); closeModal(); toast('Marked failed/returned'); });

/* ===================== 21. CUSTOMER STOREFRONT ===================== */
const SH = { items: [], st: { storeName: 'Online Store', deliveryCharge: 50, freeDelivery: 0, pickup: true, whatsapp: '' }, cat: '', q: '', sel: {}, img: {}, cart: [], blocked: null, subs: [] };
try { SH.cart = JSON.parse(localStorage.getItem('shopCart_' + SID) || '[]'); } catch (e) { }
const saveCart = () => { try { localStorage.setItem('shopCart_' + SID, JSON.stringify(SH.cart)); } catch (e) { } };
/* ---------- debug strip: open any page with ?debug=1 (or press Ctrl+Alt+D, or run rakDebug(true) in the console) ---------- */
const DBG = { err: '', steps: [] };
const dbgOn = () => { try { if (params.get('debug') === '0') return false; return params.get('debug') === '1' || localStorage.getItem('rak_debug') === '1'; } catch (e) { return params.get('debug') === '1'; } };
function dbgPaint() {
  let el = document.getElementById('dbgStrip');
  if (!dbgOn()) { if (el) el.remove(); return; }
  if (!el) { el = document.createElement('div'); el.id = 'dbgStrip'; el.style.cssText = 'position:fixed;left:0;right:0;bottom:0;z-index:2147483000;background:#111827;color:#e5e7eb;font:11px/1.45 ui-monospace,Menlo,Consolas,monospace;padding:6px 10px;white-space:pre-wrap;word-break:break-all;max-height:34vh;overflow:auto'; document.body.appendChild(el); }
  el.textContent = ['page url   : ' + location.href, 'store link : ' + storeLink(), 'view       : ' + view + '     store id: ' + (SID || '(none)'), 'state      : ' + (SH.blocked ? 'BLOCKED — ' + SH.blocked.t : (SH.state || '-')), 'last error : ' + (DBG.err || 'none'), 'steps      : ' + DBG.steps.join('  ›  ')].join('\n');
}
function dbg(step, e) { DBG.steps.push(step); if (DBG.steps.length > 10) DBG.steps.shift(); if (e) DBG.err = step + ' → ' + (e.code ? '[' + e.code + '] ' : '') + (e.message || e); dbgPaint(); }
window.rakDebug = on => { try { localStorage.setItem('rak_debug', on === false ? '0' : '1'); } catch (x) { } dbgPaint(); return 'debug strip ' + (on === false ? 'off' : 'on'); };
document.addEventListener('keydown', e => { if (e.ctrlKey && e.altKey && /^d$/i.test(e.key)) { let on = false; try { on = localStorage.getItem('rak_debug') !== '1'; } catch (x) { } window.rakDebug(on); } });

/* ---------- storefront entry ---------- */
function shopOff(t, m, o = {}) { SH.blocked = { t, m, retry: o.retry !== false }; SH.state = 'blocked'; clearTimeout(SH.slowT); SH.subs.forEach(f => f()); SH.subs = []; dbg('blocked: ' + t); renderShop(); }
function shopLoading(msg) {
  SH.state = 'loading';
  $('#app').innerHTML = `<div class="min-h-screen flex items-center justify-center p-6"><div class="text-center"><div class="spinner mx-auto"></div><div class="mt-4 text-sm text-slate-600">${esc(msg || 'Loading store… / দোকান লোড হচ্ছে…')}</div><div id="shSlow" class="hidden mt-4 text-xs text-slate-500">Taking longer than usual… <button class="${BG}" onclick="A.shRetry()">↻ Retry</button></div></div></div>`;
  clearTimeout(SH.slowT); SH.slowT = setTimeout(() => { const e = document.getElementById('shSlow'); if (e) { e.classList.remove('hidden'); dbg('slow: no answer from Firestore after 8 s'); } }, 8000);
  dbgPaint();
}
const shErrInfo = e => e && e.code === 'permission-denied'
  ? ['Store link cannot be opened', 'This shop\'s public data is not readable (permission-denied). Shop owner: publish the latest firestore.rules and make sure the Online Store feature is on in your plan. / দোকানের মালিক হলে firestore.rules পাবলিশ করুন।']
  : e && (e.code === 'unavailable' || /network|offline|failed to fetch/i.test(String(e.message || ''))) ? ['Connection problem', 'Could not reach the server. Check your internet and press Retry. / ইন্টারনেট দেখে Retry চাপুন।']
  : ['Store Temporarily Unavailable', 'This store is not taking orders right now. Please try again later.'];
async function shResolveStore(raw) {                                  // slug / typing fallback: same id in other letter-case, then a "slug" field in the public directory
  const cands = [...new Set([raw, raw.toLowerCase(), raw.replace(/\s+/g, '-').toLowerCase()])].filter(x => x && x !== SID);
  for (const c of cands) { try { const d = await getDoc(doc(db, 'store_directory', c)); if (d.exists()) return c; } catch (e) { dbg('slug lookup', e); } }
  try { const q = await getDocs(query(collection(db, 'store_directory'), where('slug', '==', raw.toLowerCase()))); if (!q.empty) return q.docs[0].id; } catch (e) { dbg('slug query', e); }
  return '';
}
A.shRetry = () => { SH.blocked = null; SH.state = 'loading'; DBG.err = ''; SH.subs.forEach(f => f()); SH.subs = []; if (SH.dirUnsub) { try { SH.dirUnsub(); } catch (e) { } SH.dirUnsub = null; } startShop(); };
function startShop() {
  dbg('start ' + storeLink());
  if (!SID) return shopOff('Invalid store link', 'Please ask the shop for their correct online store link. / দোকানের সঠিক লিংক চেয়ে নিন।', { retry: false });
  shopLoading();
  if (SH.dirUnsub) { try { SH.dirUnsub(); } catch (e) { } }
  // public directory entry decides whether this store is open (active + not expired)
  SH.dirUnsub = onSnapshot(doc(db, 'store_directory', SID), async d => {
    clearTimeout(SH.slowT);
    if (!d.exists()) {
      const alt = SH.triedAlt ? '' : await shResolveStore(SID); SH.triedAlt = true;
      if (alt && alt !== SID) { dbg('resolved "' + SID + '" → ' + alt); SID = alt; return A.shRetry(); }
      dbg('store_directory/' + SID + ' does not exist');
      return shopOff('Store not found', 'This store link is not valid. Please ask the shop for the correct link. / এই লিংকটি সঠিক নয়।');
    }
    const x = d.data(); SH.st.storeName = x.storeName || SH.st.storeName; document.title = SH.st.storeName;
    SH.wa = x.whatsapp !== false; SH.retPlan = x.returns !== false;
    if (x.online === false) return shopOff('Online store not available', 'This shop has not enabled its online store.', { retry: false });
    if (x.status !== 'active' || num(x.expiryMs) < Date.now()) return shopOff('Store Temporarily Unavailable', 'This store is not taking orders right now. Please try again later.');
    SH.state = 'ok'; dbg('directory ok (' + (x.status || '?') + ')');
    if (SH.blocked || !SH.subs.length) { SH.blocked = null; startShopData(); renderShop(); }
  }, e => { clearTimeout(SH.slowT); dbg('store_directory', e); const [tt, mm] = shErrInfo(e); shopOff(tt, mm); });
}
function startShopData() {
  SH.subs.forEach(f => f()); SH.subs = [];
  SH.subs.push(onSnapshot(scol('store_items'), s => { SH.items = s.docs.map(d => ({ id: d.id, ...d.data() })); dbg('catalog: ' + SH.items.length + ' items'); shopRefresh(); if (params.get('p') && !SH.pOpen && SH.items.length) { SH.pOpen = 1; if (SH.items.some(x => x.id === params.get('p'))) A.shZoom(params.get('p')); else toast('This product is currently unavailable', 'info'); } }, e => { dbg('store_items', e); if (e.code === 'permission-denied') { const [tt, mm] = shErrInfo(e); shopOff(tt, mm); } else toast('Could not load catalog: ' + e.message, 'err'); }));
  SH.subs.push(onSnapshot(sdoc('store_public', 'settings'), d => { if (d.exists()) { SH.st = { ...SH.st, ...d.data() }; document.title = SH.st.storeName; if (SH.st.shopLogo) { let m=document.querySelector('meta[property="og:image"]'); if(!m){m=document.createElement('meta');m.setAttribute('property','og:image');document.head.appendChild(m);} m.setAttribute('content',SH.st.shopLogo); let f=document.querySelector('link[rel="icon"]'); if(!f){f=document.createElement('link');f.rel='icon';document.head.appendChild(f);} f.href=SH.st.shopLogo; } } renderShop(); }, e => dbg('store_public', e)));
}
const shStock = (it, s) => num(it?.sizeStock?.[s]);
const shKeys = it => keysOf(it).filter(k => shStock(it, k) > 0);
const shLbl = (it, k) => k === 'FREE' ? 'Free' : vLabel(it, k);
const shPhotos = it => (it.photos && it.photos.length) ? it.photos : (it.photo ? [it.photo] : []);
function shopRefresh() { const g = $('#shGrid'); if (g) { g.innerHTML = shopGrid(); } const c = $('#shCnt'); if (c) c.textContent = SH.cart.reduce((a, l) => a + l.qty, 0); const cc = $('#shCats'); if (cc) cc.innerHTML = shopCats(); }
function shopCats() { const cats = [...new Set(SH.items.map(i => i.category).filter(Boolean))].sort(); return ['', ...cats].map(c => { const th = catTheme(c), on = SH.cat === c; return `<button class="border rounded-full px-4 py-1.5 text-sm font-semibold whitespace-nowrap transition active:scale-95 ${on ? th.on + ' shadow' : th.off + ' hover:brightness-95'}" data-c="${esc(c)}" onclick="A.shCat(this.dataset.c)">${esc(c || 'All')}</button>`; }).join(''); }
function shopGrid() {
  const q = SH.q.toLowerCase(), l = SH.items.filter(i => (!SH.cat || i.category === SH.cat) && (!q || itemHay(i).includes(q)));
  return l.map(i => {
    const keys = shKeys(i), sel = SH.sel[i.id], ph = shPhotos(i), gi = SH.img[i.id] !== undefined ? SH.img[i.id] : Math.max(0, ph.indexOf(i.photo)), main = ph[gi] || '';
    const price = sel ? priceOf(i, sel) : (keys.length ? Math.min(...keys.map(k => priceOf(i, k))) : num(i.price)), mrp = sel ? mrpOf(i, sel) : mrpOf(i, keys[0] || 'M'), off = mrp > price ? Math.round((1 - price / mrp) * 100) : 0;
    const from = !sel && keys.length > 1 && new Set(keys.map(k => priceOf(i, k))).size > 1;
  const th = catTheme(i.category), stock = keys.reduce((a, k) => a + shStock(i, k), 0);
  const stockBadge = !keys.length ? '' : stock <= 5 ? `<span class="absolute top-2 right-2 bg-amber-100 text-amber-900 border border-amber-400 text-[11px] font-bold px-2 py-0.5 rounded-full">Only ${stock} left</span>` : '<span class="absolute top-2 right-2 bg-emerald-100 text-emerald-900 border border-emerald-400 text-[11px] font-bold px-2 py-0.5 rounded-full">In stock</span>';
    return `<div class="bg-gradient-to-br ${th.card} border rounded-2xl shadow-sm overflow-hidden flex flex-col transition duration-200 hover:-translate-y-1 hover:shadow-lg active:scale-[.98]"><div class="relative aspect-square bg-slate-100">${main ? `<img loading="lazy" src="${esc(main)}" class="w-full h-full object-cover cursor-zoom-in" onclick="A.shZoom('${i.id}',${gi})" onerror="this.style.display='none'">` : '<div class="w-full h-full flex items-center justify-center text-5xl">👗</div>'}${off ? `<span class="absolute top-2 left-2 bg-red-500 text-white text-xs font-bold px-2 py-1 rounded-full">${off}% OFF</span>` : ''}${stockBadge}${!keys.length ? '<div class="absolute inset-0 bg-white/70 flex items-center justify-center font-bold text-slate-600">Out of stock</div>' : ''}</div>
    ${ph.length > 1 ? `<div class="flex gap-1 px-2 pt-2 overflow-x-auto">${ph.slice(0, 6).map((p, n) => `<img src="${esc(p)}" class="w-9 h-9 rounded object-cover border-2 ${n === gi ? 'border-indigo-600' : 'border-transparent'} cursor-pointer" onclick="A.shImg('${i.id}',${n})">`).join('')}</div>` : ''}
    <div class="p-3 flex-1 flex flex-col"><div class="font-semibold text-sm leading-tight">${esc(i.name)}</div><div class="text-xs text-slate-500">${esc(i.brand)} ${i.color ? '• ' + esc(i.color) : ''}${i.unit && i.unit !== 'pcs' ? ' • per ' + esc(i.unit) : ''}</div>${i.desc ? `<div class="text-xs text-slate-600 mt-1 line-clamp-2" style="display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden">${esc(i.desc)}</div><button class="text-xs text-indigo-600 text-left font-semibold" onclick="A.shInfo('${i.id}')">More details</button>` : ''}
    <div class="mt-1">${from ? '<span class="text-xs text-slate-500">from </span>' : ''}<span class="text-lg font-extrabold text-indigo-700">${money(price)}</span> ${mrp > price ? `<s class="text-xs text-slate-400">${money(mrp)}</s>` : ''} <button class="float-right text-xs text-indigo-600 font-semibold" onclick="A.shShareProd('${i.id}')">📤 Share</button></div>
    <div class="flex flex-wrap gap-1 mt-2">${keys.map(k => `<button class="sz ${sel === k ? 'sel' : ''}" onclick="A.shSize('${i.id}','${k}')">${esc(shLbl(i, k))}</button>`).join('')}</div>
    <div class="mt-auto pt-3 flex gap-2"><button class="flex-1 rounded-lg bg-slate-800 text-white font-semibold text-sm py-2 hover:bg-slate-900 active:scale-95 transition" onclick="A.shInfo('${i.id}')">View</button><button class="flex-[2] rounded-lg bg-indigo-600 text-white font-bold text-sm py-2 hover:bg-indigo-700 active:scale-95 transition" ${keys.length ? '' : 'disabled style="opacity:.4"'} onclick="A.shAdd('${i.id}')">🛒 Add to Cart</button></div></div></div>`;
  }).join('') || '<div class="col-span-full text-center text-slate-400 py-16">No products available right now</div>';
}
function renderShop() {
  const st = SH.st;
  if (SH.blocked) { const bl = SH.blocked; $('#app').innerHTML = `<div class="min-h-screen flex items-center justify-center p-6"><div class="bg-white rounded-2xl shadow p-8 max-w-md text-center"><div class="text-5xl">🏬</div><h1 class="text-xl font-bold mt-3">${esc(bl.t)}</h1><p class="text-sm text-slate-500 mt-2">${esc(bl.m)}</p>${SID ? `<p class="text-[11px] text-slate-400 mt-3 break-all">Store ID: ${esc(SID)}</p>` : ''}${bl.retry ? `<button class="${BP} mt-4" onclick="A.shRetry()">↻ Retry</button>` : ''}</div></div>`; dbgPaint(); return; }
  $('#app').innerHTML = `<div class="min-h-screen pb-16"><header class="bg-white shadow-sm sticky top-0 z-30"><div class="max-w-6xl mx-auto px-3 pt-3 pb-2 flex items-center gap-2">${st.shopLogo ? `<img src="${esc(st.shopLogo)}" alt="${esc(st.storeName)}" class="w-11 h-11 rounded-xl object-cover shrink-0" onerror="this.style.display='none'">` : ''}<div class="min-w-0 flex-1"><div class="font-bold text-lg truncate">${esc(st.storeName)}</div><div class="text-xs text-slate-500 truncate">${esc(st.tagline || '')}</div></div>
  <div class="flex items-center gap-1.5 shrink-0"><button class="${BG} whitespace-nowrap" onclick="A.shMy()">📦 My Orders</button>${waOn('otp') && S.waPub?.tokenSupport === true ? `<button class="${BG} whitespace-nowrap" onclick="A.shTrack()">🔎 Find</button>` : ''}${st.returnsOn && SH.retPlan !== false ? `<button class="${BG} whitespace-nowrap" onclick="A.shRetForm()">↩ Return</button>` : ''}<button class="${BP} relative whitespace-nowrap" onclick="A.shCart()">🛒 <span id="shCnt" class="font-bold">${SH.cart.reduce((a, l) => a + l.qty, 0)}</span></button></div></div>
  <div class="max-w-6xl mx-auto px-3 pb-2"><div class="relative"><span class="absolute left-3 top-1/2 -translate-y-1/2 text-lg pointer-events-none">🔍</span><input type="search" class="${IN} w-full !pl-10 !py-3 !text-base !rounded-xl" style="font-size:16px" placeholder="Search products by name, brand or colour…" value="${esc(SH.q)}" oninput="A.shQ(this.value)" autocomplete="off"></div></div>
  <div id="shCats" class="max-w-6xl mx-auto px-3 pb-2 flex gap-2 overflow-x-auto">${shopCats()}</div></header>${shBanHTML()}
  <main class="max-w-6xl mx-auto p-3"><div id="shGrid" class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">${shopGrid()}</div></main>
  <footer class="text-center text-xs text-slate-500 py-6">${esc(st.address || '')}<br>${st.phone ? 'Call: ' + esc(st.phone) : ''}</footer></div>`; shBanStart(); dbgPaint();
}
A.shCat = c => { SH.cat = c; shopRefresh(); }; A.shQ = v => { SH.q = v; const g = $('#shGrid'); if (g) g.innerHTML = shopGrid(); };
A.shSize = (id, s) => { SH.sel[id] = s; $('#shGrid').innerHTML = shopGrid(); };
A.shImg = (id, n) => { SH.img[id] = n; $('#shGrid').innerHTML = shopGrid(); };
A.shAdd = id => {
  const it = SH.items.find(i => i.id === id), s = SH.sel[id]; if (!s) return toast('Please select a size / variant', 'err');
  const l = SH.cart.find(x => x.id === id && x.size === s), q = (l ? l.qty : 0) + 1;
  if (q > shStock(it, s)) return toast('Only ' + shStock(it, s) + ' left in this option', 'err');
  if (l) l.qty = q; else SH.cart.push({ id, size: s, qty: 1 }); saveCart(); shopRefresh(); toast('Added to cart');
};
function cartCalc() { const lines = SH.cart.map(l => ({ ...l, it: SH.items.find(i => i.id === l.id) })).filter(l => l.it); const sub = sum(lines, l => priceOf(l.it, l.size) * l.qty); return { lines, sub }; }
A.shCart = () => {
  const { lines, sub } = cartCalc();
  modal('🛒 Your Cart', lines.length ? `<div class="space-y-2">${lines.map((l, i) => `<div class="flex items-center gap-2 border rounded-lg p-2">${l.it.photo ? `<img src="${esc(l.it.photo)}" class="w-12 h-12 rounded object-cover">` : ''}<div class="flex-1 min-w-0"><div class="text-sm font-semibold truncate">${esc(l.it.name)}</div><div class="text-xs text-slate-500">${esc(vLabel(l.it, l.size))} • ${money(priceOf(l.it, l.size))}</div></div><button class="${BG} !px-2" onclick="A.shQty(${i},-1)">−</button><b>${l.qty}</b><button class="${BG} !px-2" onclick="A.shQty(${i},1)">+</button></div>`).join('')}</div>
  <div class="flex justify-between font-bold mt-3 text-lg"><span>Subtotal</span><span>${money(sub)}</span></div><button class="${BGR} w-full py-3 mt-3" onclick="A.shCheckout()">Proceed to Checkout</button>` : '<div class="text-center text-slate-400 py-8">Your cart is empty</div>');
};
A.shQty = (i, d) => { const l = SH.cart[i], it = SH.items.find(x => x.id === l.id), q = l.qty + d; if (q > shStock(it, l.size)) return toast('Stock limit reached', 'err'); if (q <= 0) SH.cart.splice(i, 1); else l.qty = q; saveCart(); shopRefresh(); A.shCart(); };
function shTotals(type) { const { sub } = cartCalc(), st = SH.st; const free = num(st.freeDelivery) > 0 && sub >= num(st.freeDelivery); const delivery = type === 'pickup' ? 0 : free ? 0 : num(st.deliveryCharge); return { sub, delivery, total: sub + delivery }; }
A.shCheckout = () => {
  const st = SH.st; let saved = {}; try { saved = JSON.parse(localStorage.getItem('shopCust') || '{}'); } catch (e) { }
  modal('Checkout', `<div class="space-y-3"><div class="flex gap-2"><label class="flex-1 border rounded-lg p-2 text-sm"><input type="radio" name="ot" value="delivery" checked onchange="A.shTot()"> 🛵 Home Delivery</label>${st.pickup ? `<label class="flex-1 border rounded-lg p-2 text-sm"><input type="radio" name="ot" value="pickup" onchange="A.shTot()"> 🏪 Store Pickup</label>` : ''}</div>
  <div><label class="${LBL}">Your Name *</label><input id="co_n" class="${IN}" value="${esc(saved.n)}"></div><div><label class="${LBL}">Mobile Number *</label><input id="co_p" type="tel" class="${IN}" value="${esc(saved.p)}"></div>
  <div id="co_ab" class="space-y-3"><div><label class="${LBL}">Delivery Address *</label><textarea id="co_a" rows="2" class="${IN}">${esc(saved.a)}</textarea></div><div><label class="${LBL}">Pin Code * (6 digits)</label><input id="co_pin" inputmode="numeric" maxlength="6" class="${IN}" value="${esc(saved.pin)}" placeholder="e.g. 734001"></div></div><div><label class="${LBL}">Note (optional)</label><input id="co_nt" class="${IN}"></div>
  <div id="co_tot" class="bg-slate-50 rounded-lg p-3 text-sm"></div>${shPayBlock()}<div id="co_otpBox" class="hidden"><label class="${LBL}">Enter the OTP sent on WhatsApp to verify your mobile</label><input id="co_otp" inputmode="numeric" maxlength="6" class="${IN}"></div>
  <button id="co_btn" class="${BGR} w-full py-3" onclick="A.shPlace()">Place Order</button></div>`);
  A.shTot(); { const o = shPayOpts(SH.st), b = $('#co_btn'); if (b && !o.cod && !o.upi) { b.disabled = true; b.style.opacity = '.5'; } }
};
const otype = () => document.querySelector('input[name=ot]:checked')?.value || 'delivery';
A.shTot = () => { setTimeout(() => A.shPm && A.shPm(), 0); const t = shTotals(otype()); $('#co_ab').style.display = otype() === 'pickup' ? 'none' : ''; $('#co_tot').innerHTML = `<div class="flex justify-between"><span>Subtotal</span><span>${money(t.sub)}</span></div><div class="flex justify-between"><span>Delivery</span><span>${t.delivery ? money(t.delivery) : 'FREE'}</span></div><div class="flex justify-between font-bold text-base"><span>Total</span><span>${money(t.total)}</span></div>`; };
A.shPlace = () => run(async () => {
  const type = otype(), name = val('co_n').trim(), phone = val('co_p').trim(), addr = val('co_a').trim(), pin = val('co_pin').trim();
  if (!name || !/^\+?\d[\d\s-]{8,14}$/.test(phone)) throw new Error('Enter your name and a valid mobile number');
  if (type === 'delivery' && addr.length < 8) throw new Error('Enter full delivery address');
  if (type === 'delivery' && !/^\d{6}$/.test(pin)) throw new Error('Enter a valid 6-digit Pin Code');
  const { lines } = cartCalc(); if (!lines.length) throw new Error('Cart is empty');
  const pmeth = shPmChoice(); let shot = '', accU = null; if (pmeth === 'upi') { const l = upiAccounts(SH.st); accU = l[(SH.upiIdx || 0) % (l.length || 1)] || {}; }
  if (pmeth === 'upi') { const sf = $('#co_shot')?.files?.[0]; if (sf) { if (!/^image\/(jpeg|png|webp)$/i.test(sf.type)) throw new Error('Screenshot must be a JPG, PNG or WEBP image'); if (sf.size > 8 * 1024 * 1024) throw new Error('Screenshot is too large (max 8 MB)'); shot = await compressImage(sf, 700, 90000); } }
  if (waOn('otp') && SH.wa !== false) {                              // buyer mobile verification (OTP through the public relay)
    const p10 = phone.replace(/\D/g, '').slice(-10);
    if (SH.verified !== p10) {
      const box = $('#co_otpBox');
      if (box.classList.contains('hidden')) { await waRelay({ action: 'otp_send', phone: waPhone(phone), purpose: 'buyer', storeId: SID }); box.classList.remove('hidden'); toast('OTP sent on WhatsApp — enter it and press Place Order again', 'info'); return; }
      await waRelay({ action: 'otp_verify', phone: waPhone(phone), otp: val('co_otp').trim(), purpose: 'buyer', storeId: SID });
      SH.verified = p10;
    }
  }
  lines.forEach(l => { if (shStock(l.it, l.size) < l.qty) throw new Error(`${l.it.name} (${vLabel(l.it, l.size)}) is no longer available in that quantity`); });
  const t = shTotals(type), no = 'ON' + dkey().replace(/-/g, '').slice(2) + '-' + Math.random().toString(36).slice(2, 6).toUpperCase();
  const order = { no, source: 'online', status: 'Pending', type, customer: { name, phone, address: type === 'pickup' ? 'Store pickup' : addr, pin: type === 'pickup' ? '' : pin }, note: val('co_nt').trim(), lines: lines.map(l => ({ itemId: l.id, name: l.it.name, size: l.size, vlabel: vLabel(l.it, l.size), qty: l.qty, price: priceOf(l.it, l.size), mrp: mrpOf(l.it, l.size), photo: /^https?:\/\//i.test(l.it.photo || '') ? l.it.photo : '' })), subtotal: t.sub, delivery: t.delivery, total: t.total, payMode: 'COD', payMethod: pmeth, ...(pmeth === 'upi' ? { upiUtr: utr, payShot: shot, proofUrl: shot, upiUtr: (val('co_ref') || '').replace(/[^A-Za-z0-9\-_ ]/g, '').trim().slice(0, 30), payVerified: false, upiIdUsed: accU.id || '', upiVpa: accU.id || '' } : {}), orderRef: no, paymentMethod: pmeth === 'upi' ? 'UPI' : 'COD', payStatus: pmeth === 'upi' ? payProvider(SH.st).initialStatus() : 'COD_PENDING', expectedAmount: t.total, date: today(), ts: Date.now(), storeId: SID, buyerPhone: phone.replace(/\D/g, '').slice(-10) };
  const oref = await addDoc(scol('online_orders'), order); notifyOrder(order); try { const l = MYO(); l.unshift({ id: oref.id, no, ts: order.ts }); localStorage.setItem('myOrders_' + SID, JSON.stringify(l.slice(0, 30))); } catch (e) { }
  try { localStorage.setItem('shopCust', JSON.stringify({ n: name, p: phone, a: addr, pin })); } catch (e) { }
  SH.cart = []; saveCart(); shopRefresh();
  const msg = `New order ${no}\n${order.lines.map(l => `${l.name} (${l.vlabel}) x${l.qty}`).join('\n')}\nTotal: ${money(t.total)}\n${type === 'pickup' ? 'Store pickup' : 'Deliver to: ' + addr + ' - PIN ' + pin}\nName: ${name}, Ph: ${phone}`;
  modal('🎉 Order Placed!', `<div class="text-center space-y-3"><div class="text-lg">Your order number</div><div class="text-2xl font-bold text-indigo-700">${esc(no)}</div><div>Total ${money(t.total)} • ${type === 'pickup' ? 'Pickup from store' : 'Home delivery • PIN ' + esc(pin)}</div><div class="text-sm text-slate-500">We will confirm your order shortly.</div>
  ${SH.st.whatsapp ? `<a class="${BGR} inline-block" target="_blank" href="https://wa.me/${esc(SH.st.whatsapp)}?text=${encodeURIComponent(msg)}">Send order on WhatsApp</a>` : ''}<div class="flex gap-2 justify-center"><button class="${BP}" onclick="A.shMy()">📦 Track this order</button><button class="${BG}" onclick="A.closeModal()">Continue shopping</button></div></div>`);
});

/* =====================================================================
   22. LICENSE • SUBSCRIPTION • ACCESS CONTROL • SUPER ADMIN PANEL
   ===================================================================== */
const shellName = () => S.store ? S.settings.storeName : 'Software Admin Panel';

/* ---- subscription watcher: live store doc + timer so expiry is caught even without a Firestore change ---- */
function watchStore() {
  unsubs.push(onSnapshot(doc(db, 'stores', SID), d => {
    if (!d.exists()) { toast('Invalid or Blocked License - Contact Support', 'err'); signOut(auth); return; }
    S.store = { id: d.id, ...d.data() };
    storeTick(true);
  }, e => console.warn('store', e.message)));
  subTimer = setInterval(() => storeTick(false), 30000);
}
function storeTick(fromSnap) {
  if (!S.store) return;
  const key = subState(S.store) + '|' + !!S.store.activated + '|' + JSON.stringify(S.store.features || null);
  if (key !== lastKey) { lastKey = key; enterStore(); } else if (fromSnap) refresh();
}
/* decides what this login may see: activation -> blocked -> expired(locked) -> full app */
function enterStore() {
  dunsubs.forEach(f => f()); dunsubs = []; S.loaded = {};
  const st = S.store ? subState(S.store) : 'none';
  S.lock = S.store && st !== 'active' ? st : null;
  if (S.store && !S.isSuper) {
    if (!S.store.activated && S.user.isOwner) return renderActivation();
    if (st === 'blocked') return renderBlocked();
    if (st === 'expired') return renderExpired();
  }
  if (S.store && !S.lock) startApp(); else renderShell();   // Super Admin without a store (or with a locked store) gets only the Admin panel
}

/* ---- lock / activation screens ---- */
function lockShell(inner) {
  $('#app').innerHTML = `<div class="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-indigo-600 to-slate-800"><div class="bg-white rounded-2xl shadow-2xl w-full max-w-lg p-6">${inner}</div></div>`;
}
const supportBtn = (txt = 'Hi, I need help with my license.') => PAYMENT.supportWhatsapp ? `<a class="${BGR} inline-block mt-4" target="_blank" href="${wa(PAYMENT.supportWhatsapp, txt + (S.store ? ' Store: ' + S.store.storeName + ', License: ' + S.store.licenseId : ''))}">💬 Contact Support</a>` : '';
function renderBlocked() {
  lockShell(`<div class="text-center"><div class="text-5xl">🚫</div><h1 class="text-xl font-bold mt-2">Invalid or Blocked License - Contact Support</h1><p class="text-sm text-slate-500 mt-2">${esc(S.store?.storeName || '')}</p>${supportBtn()}<button class="${BG} w-full mt-4" onclick="A.logout()">Logout</button></div>`);
}
function renderExpired() {
  const s = S.store;
  lockShell(`<div class="text-center mb-4"><div class="text-5xl">⏳</div><h1 class="text-xl font-bold mt-2">Subscription Expired / Renew Plan</h1><p class="text-sm text-slate-500">${esc(s.storeName)} • expired on ${esc(s.expiryDate)}</p></div>
  ${S.user.isOwner ? renewHTML() : '<p class="text-sm text-center text-slate-600">Dashboard, billing, stock and orders are locked. Please ask the shop owner to renew the subscription.</p>'}
  <button class="${BG} w-full mt-4" onclick="A.logout()">Logout</button>`);
}
function renderActivation() {
  lockShell(`<div class="text-center mb-4"><div class="text-4xl">🔑</div><h1 class="text-xl font-bold mt-1">Activate Your License</h1><p class="text-sm text-slate-500 mt-1">${esc(S.store.storeName)} • ${esc(S.store.ownerEmail)}</p></div>
  <form onsubmit="event.preventDefault();A.activate()" class="space-y-3"><div><label class="${LBL}">License ID * (given by your software provider)</label><input id="act_id" class="${IN} uppercase" placeholder="RB-2026-XXXX" autocomplete="off" required></div><button class="${BP} w-full py-3">Verify &amp; Activate</button></form>
  <button class="${BG} w-full mt-3" onclick="A.logout()">Logout</button>`);
}
A.activate = () => run(async () => {
  const id = val('act_id').trim().toUpperCase();
  if (id !== String(S.store.licenseId).toUpperCase()) throw new Error('Invalid License ID for this email');
  // binds the license to this email + this Firebase account (rules only allow this once, with a matching licenseProof)
  await updateDoc(doc(db, 'stores', SID), { activated: true, ownerUid: auth.currentUser.uid, activatedAt: Date.now(), licenseProof: S.store.licenseId });
  toast('License activated ✔');
});
const lockNotice = () => card(`<div class="text-center py-8"><div class="text-5xl">🔒</div><div class="text-lg font-bold mt-2">${S.lock === 'blocked' ? 'Invalid or Blocked License - Contact Support' : 'Subscription Expired / Renew Plan'}</div><p class="text-sm text-slate-500 mt-1">Your own store modules are locked. Renew or unblock it from the customers list in the Admin panel.</p></div>`);
const subBanner = () => {
  if (!S.store || S.lock || !S.user || S.user.isDelivery) return '';
  const d = daysLeft(S.store); if (d > REMIND_DAYS) return '';
  return `<div class="bg-amber-50 border border-amber-300 text-amber-800 rounded-xl p-3 mb-4 flex flex-wrap items-center justify-between gap-2 text-sm"><span>⏰ Subscription expires in <b>${d}</b> day${d === 1 ? '' : 's'} (${esc(S.store.expiryDate)}). Renew to avoid interruption.</span>${isOwner() ? `<button class="${BP}" onclick="A.renewForm()">Renew Now</button>` : ''}</div>`;
};

/* ---- customer: license info card (read-only) ---- */
const licenseCard = () => {
  const s = S.store; if (!s) return '';
  const st = subState(s);
  return card(`<div class="font-semibold mb-3">🔑 License &amp; Subscription <span class="text-xs font-normal text-slate-500">(read-only — managed by your software provider)</span></div>
  <div class="grid md:grid-cols-2 gap-3 text-sm">${[['License ID', s.licenseId], ['Store ID', s.storeId], ['Login Email', s.ownerEmail], ['Phone / WhatsApp', s.phoneNumber], ['Plan', s.planName], ['Started', s.startDate], ['Expires', s.expiryDate + (st === 'active' ? ' (' + daysLeft(s) + ' days left)' : '')], ['Status', st.toUpperCase()]].map(([k, v]) => `<div><div class="text-xs text-slate-500">${k}</div><div class="font-semibold break-all">${esc(v)}</div></div>`).join('')}
  </div>
  <div class="mt-3 flex flex-wrap gap-2"><button class="${BP}" onclick="A.renewForm()">Renew / Upgrade Plan</button></div>`, 'mb-4');
};

/* ---- renew / payment flow (manual UPI/QR/bank now; payment-gateway ready) ---- */
function renewHTML() {
  const s = S.store, P = PAYMENT, pl = PLANS.filter(p => p.price > 0 && p.active !== false);
  return `<div class="space-y-3 text-sm">
    <div class="bg-slate-50 rounded-lg p-3">License ID: <b>${esc(s.licenseId)}</b><br>Current plan: ${esc(s.planName)} • Expiry: <b>${esc(s.expiryDate)}</b></div>
    <div class="font-semibold">Choose a plan</div>
    <div class="grid grid-cols-2 gap-2">${pl.map((p, i) => `<label class="border rounded-lg p-3 cursor-pointer block"><input type="radio" name="rn_plan" value="${esc(p.name)}" ${i === 0 ? 'checked' : ''}> <b>${esc(p.name)}</b><div class="text-xs text-slate-500">${p.days} days</div><div class="font-bold text-indigo-700">${money(p.price)}</div></label>`).join('')}</div>
    <div class="border rounded-lg p-3 space-y-1"><div class="font-semibold">Payment instructions</div>
      ${P.upiId ? `<div>UPI ID: <b>${esc(P.upiId)}</b> <button class="${BG} !py-0.5" data-v="${esc(P.upiId)}" onclick="A.cpv(this.dataset.v)">Copy</button></div>` : ''}
      ${P.qrImage ? `<img src="${esc(P.qrImage)}" class="w-40 h-40 object-contain border rounded">` : ''}
      ${P.bankInfo ? `<div class="whitespace-pre-line">${esc(P.bankInfo)}</div>` : ''}
      ${!P.upiId && !P.qrImage && !P.bankInfo ? '<div class="text-amber-600">Payment details are not set up yet — please contact support.</div>' : ''}
      <div class="text-xs text-slate-600">Write your License ID <b>${esc(s.licenseId)}</b> in the payment note / remarks, then submit the transaction reference below.</div></div>
    <div><label class="${LBL}">Payment reference / UTR / Transaction ID *</label><input id="rn_ref" class="${IN}"></div>
    <button class="${BP} w-full py-3" onclick="A.renewSubmit()">Submit Payment Details</button>
    ${P.gateway.enabled ? `<button class="${BGR} w-full py-3" onclick="A.payGateway()">💳 Pay Online (${esc(P.gateway.provider)})</button>` : ''}
    ${P.supportWhatsapp ? `<a class="${BG} block text-center" target="_blank" href="${wa(P.supportWhatsapp, `Hi, I want to renew my plan. Store: ${s.storeName}, License ID: ${s.licenseId}`)}">💬 Contact Support on WhatsApp</a>` : ''}</div>`;
}
A.renewForm = () => { if (!isOwner() || !S.store) return toast('Owner only', 'err'); modal('Renew Subscription', renewHTML()); };
A.renewSubmit = () => run(async () => {
  const name = document.querySelector('input[name=rn_plan]:checked')?.value, ref = val('rn_ref').trim(), p = PLANS.find(x => x.name === name);
  if (!p) throw new Error('Select a plan'); if (!ref) throw new Error('Enter the payment reference / transaction ID');
  await addDoc(collection(db, 'renewal_requests'), { storeId: SID, licenseId: S.store.licenseId, storeName: S.store.storeName, ownerEmail: S.store.ownerEmail, phoneNumber: S.store.phoneNumber, planName: p.name, days: p.days, amount: p.price, refNo: ref, status: 'pending', ts: Date.now() });
  closeModal(); toast('Payment details submitted. Your plan will be renewed after verification.', 'info');
});
/* ---- PAYMENT GATEWAY HOOK (Razorpay / Cashfree) — future integration point ----
   1) set PAYMENT.gateway.enabled = true  2) implement payWithGateway(plan): create the order on YOUR server (Cloud Function),
   open the gateway checkout, and let the SERVER (payment webhook) extend stores/{storeId}.expiryDate / expiryMs / status.
   Never extend a subscription from the browser. Until then the manual UPI / QR / bank flow above is used. */
async function payWithGateway(plan) { throw new Error('Online payment gateway is not enabled yet'); }
A.payGateway = () => run(async () => { const p = PLANS.find(x => x.name === document.querySelector('input[name=rn_plan]:checked')?.value); if (!p) throw new Error('Select a plan'); await payWithGateway(p); });
A.cpv = copyVal;

/* ---- Super Admin: live lists ---- */
const expSent = new Set();
function startSuper() {
  unsubs.push(onSnapshot(doc(db, 'admin_config', 'whatsapp'), d => { S.waCfg = d.exists() ? d.data() : {}; autoRemind(); refresh(); }, e => console.warn('wa cfg', e.message)));
  unsubs.push(onSnapshot(collection(db, 'stores'), snap => { S.stores = snap.docs.map(d => ({ id: d.id, ...d.data() })); autoExpire(); autoRemind(); S.loaded.stores = true; refresh(); }, e => toast('Could not load customers: ' + e.message, 'err')));
  unsubs.push(onSnapshot(collection(db, 'renewal_requests'), snap => { S.renewReqs = snap.docs.map(d => ({ id: d.id, ...d.data() })); refresh(); }, e => console.warn('renewals', e.message)));
}
function autoExpire() {   // keeps the stored status + public directory in sync once the date has passed
  S.stores.forEach(s => {
    if (s.status === 'active' && num(s.expiryMs) < Date.now() && !expSent.has(s.id)) {
      expSent.add(s.id);
      const b = writeBatch(db); b.update(doc(db, 'stores', s.id), { status: 'expired' }); b.set(doc(db, 'store_directory', s.id), { status: 'expired' }, { merge: true });
      b.commit().catch(e => { expSent.delete(s.id); console.warn(e); });
    }
  });
}

/* ---- Super Admin: page ---- */
const admList = () => { const q = S.adm.q.toLowerCase().trim(); return S.stores.filter(s => !q || [s.storeName, s.ownerName, s.ownerEmail, s.phoneNumber, s.licenseId, s.storeId].join(' ').toLowerCase().includes(q)).sort((a, b) => num(b.createdAt) - num(a.createdAt)); };
function admRows(l) {
  return l.map(s => {
    const st = subState(s);
    return `<tr><td><b>${esc(s.storeName)}</b><div class="text-xs text-slate-500">${esc(s.storeId)}</div></td><td>${esc(s.ownerName)}</td><td class="break-all">${esc(s.ownerEmail)}</td><td>${esc(s.phoneNumber)}</td>
    <td class="font-mono text-xs">${esc(s.licenseId)}<div class="${s.activated ? 'text-emerald-600' : 'text-slate-400'}">${s.activated ? '✔ activated' : 'not activated yet'}</div></td>
    <td><a class="text-xs break-all max-w-[190px] text-indigo-700 underline block" href="${esc(storeLink(s.id))}" target="_blank" rel="noopener">${esc(storeLink(s.id))}</a><button class="${BG} !py-0.5 mt-1" data-v="${esc(storeLink(s.id))}" onclick="A.cpv(this.dataset.v)">Copy</button></td>
    <td>${esc(s.planName)}${num(s.amount) ? `<div class="text-xs text-slate-400">${money(s.amount)} • ${esc(s.paymentStatus || '')}</div>` : ''}</td><td class="whitespace-nowrap">${esc(s.expiryDate)}${st === 'active' ? `<div class="text-xs ${daysLeft(s) <= 7 ? 'text-amber-600' : 'text-slate-400'}">${daysLeft(s)} day(s) left</div>` : ''}</td><td>${stateChipS(s)}</td>
    <td class="whitespace-nowrap"><button class="${BP}" onclick="A.admRenew('${s.id}')">Renew</button> <button class="${BG}" onclick="A.admEdit('${s.id}')">Edit</button> <button class="${BG}" onclick="A.admInfo('${s.id}')">Share</button> <button class="${BG}" onclick="A.admReceipt('${s.id}')">🧾 Receipt</button> <button class="${st === 'blocked' ? BGR : BR}" onclick="A.admBlock('${s.id}')">${st === 'blocked' ? 'Unblock' : 'Block'}</button></td></tr>`;
  }).join('') || '<tr><td colspan="10" class="text-center text-slate-400 py-8">No customers found</td></tr>';
}
PAGES.admin = () => {
  const cnt = k => S.stores.filter(s => subState(s) === k).length, soon = S.stores.filter(s => subState(s) === 'active' && daysLeft(s) <= 7).length;
  const pend = S.renewReqs.filter(r => r.status === 'pending').sort((a, b) => b.ts - a.ts);
  const html = title('🛡 Admin / Subscription Management', `<button class="${BP}" onclick="A.admForm()">+ Add New Customer / Give Subscription</button>`) +
    `<div class="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-4">${stat('Total Customers', S.stores.length)}${stat('Active', cnt('active'), 'text-emerald-600', soon + ' expiring within 7 days')}${stat('Expired', cnt('expired'), 'text-amber-600')}${stat('Blocked', cnt('blocked'), 'text-red-600')}</div>` + revenueHTML() +
    (pend.length ? card(`<div class="font-semibold mb-2">💳 Pending Renewal Requests (${pend.length})</div><div class="space-y-2">${pend.map(r => `<div class="flex flex-wrap items-center justify-between gap-2 border rounded-lg p-2 text-sm"><div><b>${esc(r.storeName)}</b> • ${esc(r.planName)} • ${money(r.amount)}<div class="text-xs text-slate-500">Ref: ${esc(r.refNo)} • ${esc(r.licenseId)} • ${fdt(r.ts)}</div></div><div class="flex gap-2"><button class="${BGR}" data-s="${esc(r.storeId)}" onclick="A.admRenew(this.dataset.s,'${r.id}')">Approve &amp; Renew</button><button class="${BG}" onclick="A.reqDismiss('${r.id}')">Dismiss</button></div></div>`).join('')}</div>`, 'mb-4') : '') +
    card(`<input class="${IN} md:w-96 mb-3" placeholder="🔍 Search name / phone / email / License ID" value="${esc(S.adm.q)}" oninput="A.admQ(this.value)">
    <div class="scroll-x"><table class="tbl"><thead><tr><th>Store</th><th>Customer</th><th>Email</th><th>Phone</th><th>License ID</th><th>Online Store Link</th><th>Plan</th><th>Expiry</th><th>Status</th><th></th></tr></thead><tbody id="admBody">${admRows(admList())}</tbody></table></div>`);
  return { html };
};
A.admQ = v => { S.adm.q = v; $('#admBody').innerHTML = admRows(admList()); };
A.reqDismiss = id => run(async () => { await updateDoc(doc(db, 'renewal_requests', id), { status: 'rejected' }); toast('Request dismissed'); });
A.admPlan = (v, id, amId, psId) => {
  const p = PLANS.find(x => x.name === v); if (!p) return;
  if ($('#' + id)) $('#' + id).value = p.days;
  if (amId && $('#' + amId)) $('#' + amId).value = p.price;
  if (psId && $('#' + psId)) { const e = $('#' + psId); if (p.price <= 0) e.value = 'Free / Trial'; else if (e.value === 'Free / Trial') e.value = 'Paid'; }
  const fe = $('#ad_feat'); if (fe) fe.innerHTML = featPreview(p); const re = $('#rw_feat'); if (re) re.innerHTML = featPreview(p);
  A.admCalc(); A.admRenewCalc();
};
A.admCalc = () => { const e = $('#ad_ex'); if (!e) return; const sd = val('ad_sd') || today(), d = Math.floor(num(val('ad_d'))); e.textContent = d > 0 && /^\d{4}-\d{2}-\d{2}$/.test(sd) ? addDays(sd, d) : '—'; };
A.admRenewCalc = () => { const e = $('#rw_ex'), s = S.stores.find(x => x.id === S.renewStore); if (!e || !s) return; const d = Math.floor(num(val('rw_d'))); e.textContent = d > 0 ? addDays(num(s.expiryMs) > Date.now() ? s.expiryDate : today(), d) : '—'; };

/* ---- subscription status chip: Active / Expiring Soon / Expired / Blocked ---- */
const SOON_DAYS = 7;
const stateChipS = s => { const st = subState(s); return st === 'active' && daysLeft(s) <= SOON_DAYS ? `<span class="chip bg-orange-100 text-orange-700">expiring soon</span>` : stateChip(st); };

/* ---- subscription income summary + receipts ---- */
const payList = () => S.stores.flatMap(s => (s.payments || []).map((p, idx) => ({ ...p, idx, sid: s.id, s, store: s.storeName })));
function revenueHTML() {
  const pl = payList(), paid = pl.filter(p => p.status === 'Paid'), pend = pl.filter(p => p.status === 'Pending'), ym = today().slice(0, 7);
  return `<div class="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-4">${stat('Subscription Revenue (Paid)', money(sum(paid, p => p.amount)), 'text-emerald-700', paid.length + ' payment(s)')}${stat('This Month', money(sum(paid.filter(p => String(p.date).startsWith(ym)), p => p.amount)), 'text-indigo-700')}${stat('Pending Payments', money(sum(pend, p => p.amount)), 'text-amber-600', pend.length + ' pending')}${stat('Free / Trial given', pl.filter(p => p.status === 'Free / Trial').length, 'text-slate-600')}</div>`;
}
const receiptText = (s, p) => ['*🧾 Subscription Receipt*', 'Store: ' + s.storeName, 'Customer: ' + s.ownerName, 'License ID: ' + s.licenseId, 'Plan: ' + (p?.plan || s.planName) + (p?.days ? ' (' + p.days + ' days)' : ''), 'Start Date: ' + s.startDate, 'Expiry Date: ' + s.expiryDate, 'Amount: ' + money(p ? p.amount : s.amount), 'Payment Status: ' + (p?.status || s.paymentStatus || '-'), (p?.note || s.paymentNote) ? 'Note: ' + (p?.note || s.paymentNote) : null, 'Date: ' + (p?.date || today()), '', 'Thank you! 🙏'].filter(x => x !== null).join('\n');
A.admReceipt = (id, idx) => {
  const s = S.stores.find(x => x.id === id); if (!s) return;
  const pays = s.payments || [], p = pays[idx === undefined ? pays.length - 1 : idx], txt = receiptText(s, p);
  modal('🧾 Receipt — ' + esc(s.storeName), `<div class="space-y-3"><textarea id="rc_t" rows="11" class="${IN}" data-p="${esc(s.phoneNumber)}" oninput="document.getElementById('rc_wa').href=A.waHref(this.dataset.p,this.value)">${esc(txt)}</textarea><div class="flex flex-wrap gap-2"><a id="rc_wa" class="${BGR}" target="_blank" href="${wa(s.phoneNumber, txt)}">💬 Send Receipt on WhatsApp</a><button class="${BG}" onclick="A.cpv(document.getElementById('rc_t').value)">Copy</button><button class="${BG}" onclick="A.closeModal()">Close</button></div></div>`);
};
const payOpts = cur => ['Paid', 'Pending', 'Free / Trial'].map(o => `<option ${o === cur ? 'selected' : ''}>${o}</option>`).join('');

/* ---- Super Admin: add customer / give subscription ---- */
async function createOwnerAccount(email, pw) {
  let sec; try { sec = getApp('secondary'); } catch (e) { sec = initializeApp(firebaseConfig, 'secondary'); }
  const a = getAuth(sec), cred = await createUserWithEmailAndPassword(a, email, pw);
  await signOut(a); return cred.user.uid;
}
A.admForm = () => {
  if (!S.isSuper) return toast('Super Admin only', 'err');
  const act = PLANS.filter(p => p.active !== false), p0 = act[0] || PLANS[0];
  modal('Add New Customer / Give Subscription', `<div class="grid grid-cols-2 gap-3">
    <div><label class="${LBL}">Customer Name (Owner) *</label><input id="ad_on" class="${IN}"></div>
    <div><label class="${LBL}">Store Name *</label><input id="ad_sn" class="${IN}"></div>
    <div><label class="${LBL}">Owner Email (login) *</label><input id="ad_em" type="email" class="${IN}"></div>
    <div><label class="${LBL}">Phone / WhatsApp Number *</label><input id="ad_ph" type="tel" class="${IN}"></div>
    <div><label class="${LBL}">Subscription Plan</label><select id="ad_pl" class="${IN}" onchange="A.admPlan(this.value,'ad_d','ad_am','ad_ps')">${act.map(p => `<option value="${esc(p.name)}">${esc(p.name)} — ${p.days} days${p.price > 0 ? ' — ' + money(p.price) : ''}</option>`).join('')}</select></div>
    <div><label class="${LBL}">Validity (days) — auto, editable</label><input id="ad_d" type="number" min="1" class="${IN}" value="${p0.days}" oninput="A.admCalc()"></div>
    <div><label class="${LBL}">Start Date</label><input id="ad_sd" type="date" class="${IN}" value="${today()}" onchange="A.admCalc()"></div>
    <div><label class="${LBL}">Expiry Date (calculated)</label><div id="ad_ex" class="${IN} bg-slate-50 font-semibold">${addDays(today(), p0.days)}</div></div>
    <div><label class="${LBL}">Amount (₹)</label><input id="ad_am" type="number" min="0" class="${IN}" value="${p0.price}"></div>
    <div><label class="${LBL}">Payment Status</label><select id="ad_ps" class="${IN}">${payOpts(p0.price > 0 ? 'Paid' : 'Free / Trial')}</select></div>
    <div class="col-span-2"><label class="${LBL}">🏪 Business type (only you can set this)</label><select id="ad_bz" class="${IN}">${Object.entries(BIZ).map(([k, b]) => `<option value="${k}">${b.icon} ${b.name}</option>`).join('')}</select></div>
    <div class="col-span-2"><label class="${LBL}">Login Password (auto-generated, editable)</label><input id="ad_pw" class="${IN}" value="${genPw()}"></div>
    <div class="col-span-2"><label class="${LBL}">Payment Note (optional)</label><input id="ad_pn" class="${IN}" placeholder="Paid via UPI / Cash, Transaction ID..."></div><div id="ad_feat" class="col-span-2">${featPreview(p0)}</div></div>
    <p class="text-xs text-slate-500 mt-2">On submit: a unique License ID + Store ID + Online Store Link are created and the subscription is set Active. A login account is created for the email (if it does not already exist). Credentials and a payment receipt can then be shared on WhatsApp.</p>
    <div class="flex justify-end gap-2 mt-4"><button class="${BG}" onclick="A.closeModal()">Cancel</button><button class="${BP}" onclick="A.admSave()">Create &amp; Activate</button></div>`, true);
};
A.admSave = () => run(async () => {
  if (!S.isSuper) throw new Error('Super Admin only');
  const ownerName = val('ad_on').trim(), storeName = val('ad_sn').trim(), email = val('ad_em').trim().toLowerCase(), phone = val('ad_ph').trim(), planName = val('ad_pl'), days = Math.floor(num(val('ad_d'))), pw = val('ad_pw');
  const start = val('ad_sd') || today(), amount = Math.max(0, num(val('ad_am'))), ps = val('ad_ps');
  if (!ownerName || !storeName) throw new Error('Customer name and store name are required');
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) || email.endsWith('@' + STAFF_DOMAIN)) throw new Error('Enter a valid owner email');
  if (!/^\+?\d[\d\s-]{8,14}$/.test(phone)) throw new Error('Enter a valid phone / WhatsApp number');
  if (days < 1) throw new Error('Validity must be at least 1 day');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(start)) throw new Error('Enter a valid start date');
  if (S.stores.some(x => x.ownerEmail === email)) throw new Error('A license already exists for this email — use Renew / Edit');
  const isMe = email === SUPER_ADMIN_EMAIL;
  if (!isMe && pw.length < 6) throw new Error('Password must be at least 6 characters');
  let licenseId; do { licenseId = 'RB-' + new Date().getFullYear() + '-' + (1000 + Math.floor(Math.random() * 9000)); } while (S.stores.some(x => x.licenseId === licenseId));
  let storeId; do { storeId = slugify(storeName) + '-' + rndStr(4); } while (S.stores.some(x => x.id === storeId));
  let note = '', ownerUid = '';
  if (isMe) { ownerUid = auth.currentUser.uid; note = 'self'; }
  else { try { ownerUid = await createOwnerAccount(email, pw); note = 'created'; } catch (e) { if (String(e.code || '').includes('email-already-in-use')) note = 'existing'; else throw e; } }
  const pl = PLANS.find(x => x.name === planName) || {}, expiry = addDays(start, days), wph = phone.replace(/\D/g, '').replace(/^(\d{10})$/, '91$1');
  const pay = { ts: Date.now(), date: today(), type: 'new', plan: planName, days, amount, status: ps, note: val('ad_pn').trim() };
  const store = { licenseId, storeId, storeSlug: storeId, bizType: val('ad_bz') || 'garment', storeName, ownerName, ownerEmail: email, phoneNumber: phone, planName, validityDays: days, features: pl.features || allFeat(true), maxProducts: num(pl.maxProducts), maxStaff: num(pl.maxStaff), startDate: start, expiryDate: expiry, expiryMs: expMs(expiry), status: 'active', paymentStatus: ps, paymentNote: pay.note, amount, payments: [pay], activated: isMe, ownerUid, createdAt: Date.now() };
  const b = writeBatch(db);
  b.set(doc(db, 'stores', storeId), store);
  b.set(doc(db, 'store_directory', storeId), { storeId, storeName, status: 'active', expiryMs: store.expiryMs, ...dirFlags(store.features) });
  b.set(doc(db, 'stores', storeId, 'meta', 'settings'), { ...DEF_SETTINGS, storeName, phone, email, whatsapp: wph });
  b.set(doc(db, 'stores', storeId, 'store_public', 'settings'), { storeName, tagline: '', address: '', phone, deliveryCharge: DEF_SETTINGS.deliveryCharge, freeDelivery: DEF_SETTINGS.freeDelivery, pickup: true, whatsapp: wph });
  await b.commit();
  S.stores.push({ id: storeId, ...store });
  autoWelcome({ id: storeId, ...store }, note === 'created' ? pw : '', note);
  modal('✅ Customer Created', summaryHTML({ id: storeId, ...store }, note === 'created' ? pw : '', note));
});
const shareText = (s, pw, note) => ['*Rak Book — Account Ready* ✅', 'Store: ' + s.storeName, 'License ID: ' + s.licenseId, 'Login Email: ' + s.ownerEmail, pw ? 'Password: ' + pw : (note === 'existing' ? 'Password: (use your existing password)' : null), 'Login Link: ' + base(), 'Online Store Link: ' + storeLink(s.id), 'Plan: ' + s.planName, 'Start Date: ' + s.startDate, 'Valid Till: ' + s.expiryDate, num(s.amount) ? 'Amount: ' + money(s.amount) + ' (' + (s.paymentStatus || '-') + ')' : null].filter(Boolean).join('\n');
function summaryHTML(s, pw, note) {
  const rows = [['License ID', s.licenseId], ['Login Email', s.ownerEmail], ...(pw ? [['Login Password (shown only now)', pw]] : []), ['Online Store Link', storeLink(s.id)], ['Valid Till (' + s.planName + ')', s.expiryDate]], txt = shareText(s, pw, note);
  return `<div class="space-y-2"><div class="text-center"><div class="font-bold text-lg">${esc(s.storeName)}</div><div class="text-sm text-slate-500">${esc(s.ownerName)} • ${esc(s.phoneNumber)}</div></div>
  ${rows.map(([k, v]) => `<div class="flex items-center gap-2 border rounded-lg p-2"><div class="min-w-0 flex-1"><div class="text-xs text-slate-500">${esc(k)}</div><div class="font-semibold break-all text-sm">${esc(v)}</div></div><button class="${BG}" data-v="${esc(v)}" onclick="A.cpv(this.dataset.v)">Copy</button></div>`).join('')}
  ${note === 'existing' ? '<div class="text-xs text-amber-700 bg-amber-50 rounded-lg p-2">A login for this email already existed, so its password was NOT changed. The customer must use their existing password (or Firebase “Forgot password”). They still must verify the License ID on first login.</div>' : ''}
  ${note === 'self' ? '<div class="text-xs text-slate-500">This is your own email — log in with your normal password. Your license is already activated.</div>' : ''}
  <div class="flex flex-wrap gap-2 pt-2"><button class="${BP}" data-v="${esc(txt)}" onclick="A.cpv(this.dataset.v)">Copy All</button><a class="${BGR}" target="_blank" href="${wa(s.phoneNumber, txt)}">WhatsApp Credentials</a><button class="${BG}" onclick="A.admReceipt('${s.id}')">🧾 Receipt (WhatsApp)</button><button class="${BG}" onclick="A.closeModal()">Close</button></div></div>`;
}
A.admInfo = id => { const s = S.stores.find(x => x.id === id); if (s) modal('Share — ' + esc(s.storeName), summaryHTML(s, '', 'info')); };

/* ---- Super Admin: renew / edit / block ---- */
A.admRenew = (id, reqId) => {
  const s = S.stores.find(x => x.id === id); if (!s) return;
  const rq = reqId ? S.renewReqs.find(x => x.id === reqId) : null; S.renewReqId = reqId || ''; S.renewStore = id;
  const p = PLANS.find(x => x.name === (rq?.planName || s.planName)) || PLANS[1] || PLANS[0], st = subState(s), from = num(s.expiryMs) > Date.now() ? s.expiryDate : today(), amt = rq ? num(rq.amount) : p.price;
  modal('Renew — ' + esc(s.storeName), `<div class="text-sm mb-3">Current expiry: <b>${esc(s.expiryDate)}</b> ${stateChipS(s)}<br><span class="text-xs text-slate-500">New days are added after ${esc(from)}${num(s.expiryMs) > Date.now() ? ' (remaining days are kept)' : ' (already expired — counted from today)'}.</span></div>
  ${rq ? `<div class="bg-indigo-50 rounded-lg p-2 text-sm mb-3">Customer submitted: <b>${esc(rq.planName)}</b> • ${money(rq.amount)} • Ref: <b>${esc(rq.refNo)}</b></div>` : ''}
  <div class="grid grid-cols-2 gap-3"><div><label class="${LBL}">Plan</label><select id="rw_pl" class="${IN}" onchange="A.admPlan(this.value,'rw_d','rw_am','rw_ps')">${PLANS.map(x => `<option value="${esc(x.name)}" ${x.name === p.name ? 'selected' : ''}>${esc(x.name)} — ${x.days} days</option>`).join('')}</select></div>
  <div><label class="${LBL}">Add days</label><input id="rw_d" type="number" min="1" class="${IN}" value="${p.days}" oninput="A.admRenewCalc()"></div>
  <div><label class="${LBL}">Amount (₹)</label><input id="rw_am" type="number" min="0" class="${IN}" value="${amt}"></div>
  <div><label class="${LBL}">New Expiry Date</label><div id="rw_ex" class="${IN} bg-slate-50 font-semibold">${addDays(from, p.days)}</div></div>
  <div><label class="${LBL}">Payment Status</label><select id="rw_ps" class="${IN}">${payOpts('Paid')}</select></div>
  <div><label class="${LBL}">Payment Note</label><input id="rw_pn" class="${IN}" value="${esc(rq ? 'Ref: ' + rq.refNo : '')}"></div></div>
  <div id="rw_feat" class="mt-3">${featPreview(p)}</div><div class="flex justify-end gap-2 mt-4"><button class="${BG}" onclick="A.closeModal()">Cancel</button><button class="${BP}" onclick="A.admRenewSave('${id}')">Renew</button></div>`);
};
A.admRenewSave = id => run(async () => {
  if (!S.isSuper) throw new Error('Super Admin only');
  const s = S.stores.find(x => x.id === id), days = Math.floor(num(val('rw_d'))); if (days < 1) throw new Error('Days must be at least 1');
  const wasLive = num(s.expiryMs) > Date.now(), exp = addDays(wasLive ? s.expiryDate : today(), days), status = s.status === 'blocked' ? 'blocked' : 'active', amount = Math.max(0, num(val('rw_am')));
  const pay = { ts: Date.now(), date: today(), type: 'renew', plan: val('rw_pl'), days, amount, status: val('rw_ps'), note: val('rw_pn').trim() };
  const pl = PLANS.find(x => x.name === val('rw_pl')) || {}, upd = { planName: val('rw_pl'), ...(pl.features ? { features: pl.features, maxProducts: num(pl.maxProducts), maxStaff: num(pl.maxStaff) } : {}), expiryDate: exp, expiryMs: expMs(exp), status, paymentStatus: pay.status, paymentNote: pay.note, amount, validityDays: days, payments: [...(s.payments || []), pay], lastRenewedAt: Date.now() };
  if (!wasLive) upd.startDate = today();
  const b = writeBatch(db);
  b.update(doc(db, 'stores', id), upd); b.set(doc(db, 'store_directory', id), { storeId: id, storeName: s.storeName, status, expiryMs: upd.expiryMs, ...dirFlags(upd.features || s.features) }, { merge: true });
  if (S.renewReqId) b.update(doc(db, 'renewal_requests', S.renewReqId), { status: 'approved', approvedAt: Date.now() });
  await b.commit(); expSent.delete(id); S.renewReqId = '';
  closeModal(); toast('Renewed till ' + exp);
  setTimeout(() => A.admReceipt(id), 300);   // receipt ready to share on WhatsApp (after the live listener has the new payment)
});
A.admEdit = id => {
  const s = S.stores.find(x => x.id === id); if (!s) return;
  modal('Edit — ' + esc(s.storeName), `<div class="grid grid-cols-2 gap-3">
    <div><label class="${LBL}">Customer Name *</label><input id="ed_on" class="${IN}" value="${esc(s.ownerName)}"></div>
    <div><label class="${LBL}">Store Name *</label><input id="ed_sn" class="${IN}" value="${esc(s.storeName)}"></div>
    <div><label class="${LBL}">Owner Email (bound to license)</label><input class="${IN} bg-slate-100" value="${esc(s.ownerEmail)}" disabled></div>
    <div><label class="${LBL}">Phone / WhatsApp *</label><input id="ed_ph" class="${IN}" value="${esc(s.phoneNumber)}"></div>
    <div><label class="${LBL}">Plan</label><select id="ed_pl" class="${IN}">${[...new Set([...PLANS.map(p => p.name), s.planName])].map(n => `<option ${n === s.planName ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select></div>
    <div><label class="${LBL}">Expiry Date</label><input id="ed_ex" type="date" class="${IN}" value="${esc(s.expiryDate)}"></div>
    <div class="col-span-2"><label class="${LBL}">🏪 Business type (only you can set this)</label><select id="ed_bz" class="${IN}">${Object.entries(BIZ).map(([k, b]) => `<option value="${k}" ${(s.bizType || 'garment') === k ? 'selected' : ''}>${b.icon} ${b.name}</option>`).join('')}</select></div>
    <div><label class="${LBL}">Status</label><select id="ed_st" class="${IN}">${['active', 'expired', 'blocked'].map(o => `<option ${o === s.status ? 'selected' : ''}>${o}</option>`).join('')}</select></div>
    <div><label class="${LBL}">Payment Status</label><select id="ed_ps" class="${IN}">${payOpts(s.paymentStatus)}</select></div>
    <div class="col-span-2"><label class="${LBL}">Payment Note</label><input id="ed_pn" class="${IN}" value="${esc(s.paymentNote)}"></div>
    <label class="col-span-2 flex items-center gap-2 text-sm"><input id="ed_rs" type="checkbox"> Reset activation (customer must verify the License ID again — use if their login account was recreated)</label></div>
    <div class="flex justify-end gap-2 mt-4"><button class="${BG}" onclick="A.closeModal()">Cancel</button><button class="${BP}" onclick="A.admEditSave('${id}')">Save</button></div>`, true);
};
A.admEditSave = id => run(async () => {
  if (!S.isSuper) throw new Error('Super Admin only');
  const ownerName = val('ed_on').trim(), storeName = val('ed_sn').trim(), phone = val('ed_ph').trim(), ex = val('ed_ex'), status = val('ed_st');
  if (!ownerName || !storeName || !phone || !ex) throw new Error('Name, store name, phone and expiry date are required');
  const upd = { ownerName, storeName, phoneNumber: phone, planName: val('ed_pl'), expiryDate: ex, expiryMs: expMs(ex), status, paymentStatus: val('ed_ps'), paymentNote: val('ed_pn').trim(), bizType: val('ed_bz') || 'garment' };
  if (chk('ed_rs')) { upd.activated = false; upd.ownerUid = ''; }
  const s0 = S.stores.find(x => x.id === id), pl0 = PLANS.find(x => x.name === upd.planName);
  if (pl0 && s0 && s0.planName !== upd.planName) Object.assign(upd, { features: pl0.features || allFeat(true), maxProducts: num(pl0.maxProducts), maxStaff: num(pl0.maxStaff) });
  const b = writeBatch(db);
  b.update(doc(db, 'stores', id), upd); b.set(doc(db, 'store_directory', id), { storeId: id, storeName, status, expiryMs: upd.expiryMs, ...dirFlags(upd.features || S.stores.find(x => x.id === id)?.features) }, { merge: true });
  b.set(doc(db, 'stores', id, 'store_public', 'settings'), { bizType: upd.bizType }, { merge: true });
  await b.commit(); expSent.delete(id); closeModal(); toast('Customer updated');
});
A.admBlock = id => {
  const s = S.stores.find(x => x.id === id), blocked = s.status === 'blocked';
  if (!confirm((blocked ? 'Unblock ' : 'Block ') + s.storeName + '?' + (blocked ? '' : '\nThey will be locked out of the app and their online store will show "Temporarily Unavailable".'))) return;
  run(async () => {
    const status = blocked ? 'active' : 'blocked', b = writeBatch(db);
    b.update(doc(db, 'stores', id), { status }); b.set(doc(db, 'store_directory', id), { status }, { merge: true });
    await b.commit(); expSent.delete(id); toast(blocked ? 'Unblocked' : 'Blocked');
  });
};

/* =====================================================================
   22b. PLANS • FEATURE LOCKS • WHATSAPP/OTP • PAYMENTS • EXPIRY • ADMIN SETTINGS • STAFF LINK
   ===================================================================== */
const ADM_PAGES = new Set(['admin', 'plans', 'payments', 'expiry', 'whatsapp', 'adminset']);
const featOn = k => S.isSuper || !S.store || !S.store.features || S.store.features[k] === true || (NEWF.includes(k) && S.store.features[k] === undefined);     // stores created before plans existed (no features object) keep everything unlocked
const featName = k => (FEATURES.find(f => f[0] === k) || [k, k])[1];
const dirFlags = f => ({ online: f?.online !== false, whatsapp: f?.whatsapp !== false, returns: f?.returns !== false });
const overLimit = (k, n) => { const m = num(S.store?.[k]); return !S.isSuper && m > 0 && n >= m; };
const limitMsg = what => `Your plan allows only ${what === 'products' ? num(S.store?.maxProducts) + ' products' : num(S.store?.maxStaff) + ' staff accounts'}. Upgrade your plan to add more.`;
const upgradeNotice = k => toast('🔒 ' + featName(k) + ' is not included in your ' + (S.store?.planName || '') + ' plan. Please upgrade.', 'err');
const featLockHTML = k => card(`<div class="text-center py-10"><div class="text-5xl">🔒</div><div class="text-lg font-bold mt-2">${esc(featName(k))} is locked</div><p class="text-sm text-slate-500 mt-1">This feature is not included in your <b>${esc(S.store?.planName || '')}</b> plan.${isOwner() ? '' : ' Please ask the shop owner to upgrade.'}</p>${isOwner() ? `<button class="${BP} mt-4" onclick="A.renewForm()">Upgrade / Renew Plan</button>` : ''}</div>`);
const navBtn = n => { const m = /^(\S+)\s+([\s\S]*)$/.exec(n.label) || [0, '•', n.label]; return `<button class="nav-btn" data-p="${n.id}" title="${esc(m[2])}" onclick="A.go('${n.id}')"><span class="nav-ic">${m[1]}</span><span class="nav-txt">${m[2]}</span>${n.f && S.store && !featOn(n.f) ? '<span class="ml-auto nav-txt">🔒</span>' : ''}${n.badge ? '<span id="bdg" class="ml-auto hidden bg-red-500 text-white text-xs rounded-full px-2 py-0.5 nav-txt"></span>' : ''}</button>`; };
const NAV_GROUPS = [{ ids: ['dashboard', 'pos', 'sales', 'inventory', 'barcode'] }, { id: 'g1', name: '🏭 Purchase & Party', ids: ['suppliers', 'purchase', 'due'] }, { id: 'g2', name: '🛒 Online Store', ids: ['orders', 'delivery', 'retreq'] }, { id: 'g3', name: '📈 Accounts & Reports', ids: ['expenses', 'reports', 'gst'] }, { ids: ['users', 'settings', 'wastore'] }];
function navHTML(nav) {
  const shop = nav.filter(n => !n.super), main = nav.filter(n => n.super && n.grp !== 'system'), sys = nav.filter(n => n.super && n.grp === 'system');
  const hd = t => `<div class="px-3 pt-3 pb-1 text-[10px] font-bold uppercase tracking-wider text-slate-400 nav-txt">${t}</div>`;
  const open = LS.get('navOpen', {}), mini = LS.get('navMini', false), used = new Set();
  let h = '';
  NAV_GROUPS.forEach(g => {
    const items = g.ids.map(id => shop.find(n => n.id === id)).filter(Boolean); items.forEach(n => used.add(n.id)); if (!items.length) return;
    if (!g.id) { h += items.map(navBtn).join(''); return; }
    const isOpen = mini || open[g.id] || items.some(n => n.id === S.page), m = /^(\S+)\s+([\s\S]*)$/.exec(g.name);
    h += `<button class="grp-h" title="${esc(m[2])}" onclick="A.navGrp('${g.id}')"><span class="nav-ic">${m[1]}</span><span class="nav-txt flex-1 text-left">${m[2]}</span><span class="nav-txt chev">${isOpen ? '▾' : '▸'}</span></button><div class="grp-b ${isOpen ? '' : 'hidden'}">${items.map(navBtn).join('')}</div>`;
  });
  h += shop.filter(n => !used.has(n.id)).map(navBtn).join('');
  return h + (S.isSuper ? (main.length ? hd('Main Menu') + main.map(navBtn).join('') : '') + (sys.length ? hd('System') + sys.map(navBtn).join('') : '') : '');
}
function plansSnap(snap) {
  const l = snap.docs.map(d => ({ id: d.id, ...d.data() })).sort((a, b) => num(a.order) - num(b.order) || num(a.price) - num(b.price));
  PLANS.splice(0, PLANS.length, ...(l.length ? l : DEFAULT_PLANS.map(p => ({ ...p }))));
  S.plansFromDb = l.length > 0; refresh();
}
const staffLinkCard = () => card(`<div class="font-semibold mb-2">🔗 Staff Login Link</div><div class="text-xs text-slate-500">Give this link to your staff. They sign in with their Phone Number + Password and get only the permissions you set.</div><div class="break-all text-indigo-700 text-sm mt-2">${esc(base())}?view=staff</div><div class="flex gap-2 mt-2"><button class="${BG}" onclick="A.copy('staff')">Copy Link</button><a class="${BGR}" target="_blank" href="https://wa.me/?text=${encodeURIComponent('Staff login for ' + S.settings.storeName + ': ' + base() + '?view=staff')}">WhatsApp Share</a></div>${S.store?.maxStaff ? `<div class="text-xs text-slate-500 mt-2">Plan limit: ${S.users.filter(u => u.role !== 'Delivery Boy').length} / ${num(S.store.maxStaff)} staff accounts</div>` : ''}`, 'mb-4');

/* ---- WhatsApp sending (admin side) ---- */
async function waSend(to, text) {
  const c = S.waCfg || {}; if (!c.endpoint) throw new Error('WhatsApp API is not configured');
  const phone = waPhone(to);
  if (c.provider === 'meta') {
    const r = await fetch(c.endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + c.apiKey }, body: JSON.stringify({ messaging_product: 'whatsapp', to: phone, type: 'text', text: { body: text } }) });
    const j = await r.json().catch(() => ({})); if (!r.ok) { const er = new Error(j.error?.message || 'Meta API error ' + r.status); er.metaCode = j.error?.code; er.status = r.status; throw er; } return j;
  }
  return waRelay({ action: 'send', to: phone, text, sender: c.sender, token: c.apiKey, provider: c.provider }, c.endpoint);
}
const remindText = s => `Hello ${s.ownerName}, your ${s.planName} subscription for ${s.storeName} ${subState(s) === 'expired' ? 'expired on ' + s.expiryDate : 'expires on ' + s.expiryDate + ' (' + daysLeft(s) + ' day(s) left)'}. Please renew to avoid interruption. License ID: ${s.licenseId}`;
const remSent = new Set();
function autoRemind() {
  const c = S.waCfg; if (!c?.toggles?.expiry || !c.endpoint) return;
  S.stores.forEach(s => {
    if (subState(s) !== 'active' || daysLeft(s) > REMIND_DAYS || s.lastReminder === today() || remSent.has(s.id)) return;
    remSent.add(s.id);
    waSend(s.phoneNumber, remindText(s)).then(() => updateDoc(doc(db, 'stores', s.id), { lastReminder: today() })).catch(e => { remSent.delete(s.id); console.warn('reminder', e.message); });
  });
}
function autoWelcome(s, pw, note) {
  if (!S.waCfg?.toggles?.welcome || !S.waCfg.endpoint) return;
  waSend(s.phoneNumber, shareText(s, pw, note)).then(() => toast('Welcome message sent on WhatsApp', 'info')).catch(e => toast('WhatsApp: ' + e.message, 'err'));
}
/* ---- shop side: online-order notification + POS receipt through the public relay (no secret key in the browser) ---- */
function notifyOrder(o) {
  if (!waOn('order') || SH.wa === false) return;
  const items = o.lines.map(l => `• ${l.name} (${l.vlabel}) × ${l.qty}`).join('\n'), st = SH.st, where = o.type === 'pickup' ? 'Store pickup' : 'Delivery to: ' + o.customer.address + ' - PIN ' + o.customer.pin;
  const buyer = [`Hello ${o.customer.name},`, `Your order *${o.no}* at ${st.storeName} is received ✅`, items, 'Total: ' + money(o.total), where, 'We will confirm shortly. Thank you!'].join('\n');
  const owner = [`🛒 New online order *${o.no}*`, items, 'Total: ' + money(o.total), `Customer: ${o.customer.name} (${o.customer.phone})`, where].join('\n');
  waRelay({ action: 'send', to: waPhone(o.customer.phone), text: buyer, storeId: SID, kind: 'order_buyer' }).catch(() => { });
  if (st.whatsapp) waRelay({ action: 'send', to: waPhone(st.whatsapp), text: owner, storeId: SID, kind: 'order_owner' }).catch(() => { });
}
A.autoReceipt = id => run(async () => {
  const s = S.sales.find(x => x.id === id); if (!s) throw new Error('Bill not found yet, try again');
  const txt = [`🧾 *${S.settings.storeName}*`, 'Bill: ' + s.no, 'Date: ' + fdt(s.ts), ...s.lines.map(l => `• ${l.name} (${lineLbl(l, itemOf(l))}) × ${l.qty} = ${money(num(l.price) * l.qty - num(l.disc))}`), 'Total: ' + money(s.total), num(s.payments?.due) ? 'Due: ' + money(s.payments.due) : null, '', 'Thank you! Visit again 🙏'].filter(x => x !== null).join('\n');
  await waRelay({ action: 'send', to: waPhone(s.customerPhone), text: txt, storeId: SID, kind: 'receipt' }); toast('Receipt sent on WhatsApp');
});
/* ---- online-store buyer: track orders with mobile + OTP ---- */
A.shTrack = () => modal('📦 Track my order', `<div class="space-y-3"><div><label class="${LBL}">Mobile number used for the order</label><input id="tr_p" type="tel" class="${IN}"></div><div id="tr_ob" class="hidden"><label class="${LBL}">OTP (sent on WhatsApp)</label><input id="tr_o" inputmode="numeric" maxlength="6" class="${IN}"></div><button id="tr_b" class="${BP} w-full" onclick="A.shTrackGo()">Send OTP</button><div id="tr_res" class="space-y-2"></div></div>`);
A.shTrackGo = () => run(async () => {
  const ph = val('tr_p').trim(), p10 = ph.replace(/\D/g, '').slice(-10); if (p10.length < 10) throw new Error('Enter a valid mobile number');
  if ($('#tr_ob').classList.contains('hidden')) { await waRelay({ action: 'otp_send', phone: waPhone(ph), purpose: 'buyer', storeId: SID }); $('#tr_ob').classList.remove('hidden'); $('#tr_b').textContent = 'Verify & Show Orders'; return toast('OTP sent on WhatsApp', 'info'); }
  const r = await waRelay({ action: 'otp_verify', phone: waPhone(ph), otp: val('tr_o').trim(), purpose: 'buyer', storeId: SID, wantToken: true });
  SH.verified = p10;
  if (!r.customToken) throw new Error('Mobile verified, but the server did not return an access token for order tracking');
  await signInWithCustomToken(auth, r.customToken);
  const s = await getDocs(query(scol('online_orders'), where('buyerPhone', '==', p10))), l = s.docs.map(d => d.data()).sort((a, b) => num(b.ts) - num(a.ts));
  $('#tr_res').innerHTML = l.map(o => `<div class="border rounded-lg p-2 text-sm"><div class="flex justify-between"><b>${esc(o.no)}</b><span class="chip ${stColor(o.status)}">${esc(o.status)}</span></div><div class="text-xs text-slate-500">${fdt(o.ts)} • ${money(o.total)}</div>${o.status === 'Out for Delivery' ? shBoyCard(o) : ''}${retOk(o) ? `<button class="${BG} mt-1 !py-1" data-n="${esc(o.no)}" data-p="${esc(p10)}" onclick="A.shRetForm(this.dataset.n,this.dataset.p)">↩ Request return</button>` : ''}</div>`).join('') || '<div class="text-slate-400 text-center">No orders found for this number</div>';
});

/* ===================== SUBSCRIPTION PLANS PAGE ===================== */
const featPreview = p => {
  const f = p?.features || {}, mp = num(p?.maxProducts), ms = num(p?.maxStaff);
  return `<div class="border rounded-lg p-3 bg-slate-50 text-sm"><div class="font-semibold mb-1">Plan features${p ? ' — ' + esc(p.name) : ''}</div><div class="grid grid-cols-1 sm:grid-cols-2 gap-1">${FEATURES.map(([k, l]) => `<div class="${featVal(f, k) ? 'text-emerald-700' : 'text-slate-400 line-through'}">${featVal(f, k) ? '✔' : '✖'} ${l}</div>`).join('')}</div><div class="text-xs text-slate-500 mt-2">Max products: <b>${mp || 'Unlimited'}</b> • Max staff: <b>${ms || 'Unlimited'}</b></div></div>`;
};
PAGES.plans = () => {
  const html = title('🏷 Subscription Plans', `<button class="${BP}" onclick="A.planForm()" ${S.plansFromDb ? '' : 'disabled style="opacity:.5"'}>+ Create Plan</button>`) +
    (S.plansFromDb ? '' : card(`<div class="flex flex-wrap items-center justify-between gap-2"><div class="text-sm"><b>Showing built-in default plans.</b><br><span class="text-slate-500">Save them to the database once, then you can edit prices &amp; feature ticks, or create new plans.</span></div><button class="${BP}" onclick="A.plSeed()">Save default plans to database</button></div>`, 'mb-4 border-amber-300 bg-amber-50')) +
    `<div class="grid md:grid-cols-2 xl:grid-cols-3 gap-4">${PLANS.map(p => card(`<div class="flex justify-between items-start"><div><div class="text-lg font-bold">${esc(p.name)}</div><div class="text-2xl font-extrabold text-indigo-700 mt-1">${p.price > 0 ? money(p.price) : 'Free'}</div><div class="text-xs text-slate-500">${num(p.days)} days validity</div></div><span class="chip ${p.active !== false ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-200 text-slate-600'}">${p.active !== false ? 'Active' : 'Hidden'}</span></div><div class="mt-3">${featPreview(p)}</div><div class="text-xs text-slate-500 mt-2">${S.stores.filter(s => s.planName === p.name).length} customer(s) on this plan</div>
      <div class="flex flex-wrap gap-2 mt-3">${p.id ? `<button class="${BP}" onclick="A.planForm('${p.id}')">Edit</button><button class="${BG}" onclick="A.plToggle('${p.id}')">${p.active !== false ? 'Hide' : 'Show'}</button><button class="${BR}" onclick="A.plDel('${p.id}')">Delete</button>` : ''}</div>`)).join('')}</div>`;
  return { html };
};
A.plSeed = () => run(async () => { if (!S.isSuper) throw new Error('Super Admin only'); const b = writeBatch(db); DEFAULT_PLANS.forEach((p, i) => b.set(doc(db, 'plans', slugify(p.name)), { ...p, order: i + 1, createdAt: Date.now() })); await b.commit(); toast('Default plans saved — you can edit them now'); });
A.plToggle = id => run(async () => { const p = PLANS.find(x => x.id === id); await updateDoc(doc(db, 'plans', id), { active: p.active === false }); });
A.plDel = id => { const p = PLANS.find(x => x.id === id), n = S.stores.filter(s => s.planName === p?.name).length; if (!confirm('Delete plan "' + p.name + '"?' + (n ? '\n' + n + ' existing customer(s) keep their current features until renewed.' : ''))) return; run(async () => { await deleteDoc(doc(db, 'plans', id)); toast('Plan deleted'); }); };
A.plAll = on => FEATURES.forEach(([k]) => { const e = $('#pl_f_' + k); if (e) e.checked = on; });
A.planForm = id => {
  if (!S.isSuper) return toast('Super Admin only', 'err');
  const p = id ? PLANS.find(x => x.id === id) : { name: '', days: 30, price: 0, features: allFeat(true), maxProducts: 0, maxStaff: 0, active: true, order: PLANS.length + 1 };
  modal(id ? 'Edit Plan — ' + esc(p.name) : 'Create Plan', `<div class="grid grid-cols-2 gap-3">
    <div class="col-span-2"><label class="${LBL}">Plan Name * (e.g. Trial, Silver, Gold, Pro)</label><input id="pl_n" class="${IN}" value="${esc(p.name)}"></div>
    <div><label class="${LBL}">Price (₹)</label><input id="pl_p" type="number" min="0" class="${IN}" value="${num(p.price)}"></div>
    <div><label class="${LBL}">Validity (Days) *</label><input id="pl_d" type="number" min="1" class="${IN}" value="${num(p.days)}"></div>
    <div><label class="${LBL}">Max products (0 = unlimited)</label><input id="pl_mp" type="number" min="0" class="${IN}" value="${num(p.maxProducts)}"></div>
    <div><label class="${LBL}">Max staff accounts (0 = unlimited)</label><input id="pl_ms" type="number" min="0" class="${IN}" value="${num(p.maxStaff)}"></div>
    <div><label class="${LBL}">Display order</label><input id="pl_o" type="number" class="${IN}" value="${num(p.order)}"></div>
    <div class="flex items-end"><label class="flex items-center gap-2 text-sm font-semibold"><input id="pl_a" type="checkbox" ${p.active !== false ? 'checked' : ''}> Active (available when giving subscriptions)</label></div>
    <div class="col-span-2"><div class="flex justify-between items-center mb-1"><span class="${LBL} !mb-0">Features included (tick)</span><span class="text-xs"><button type="button" class="text-indigo-600" onclick="A.plAll(true)">Select all</button> · <button type="button" class="text-slate-500" onclick="A.plAll(false)">Clear</button></span></div>
      <div class="grid sm:grid-cols-2 gap-2">${FEATURES.map(([k, l]) => `<label class="flex items-center gap-2 border rounded-lg px-3 py-2 text-sm cursor-pointer"><input id="pl_f_${k}" type="checkbox" ${featVal(p.features, k) ? 'checked' : ''}> ${l}</label>`).join('')}</div></div>
    ${id ? `<label class="col-span-2 flex items-center gap-2 text-sm bg-amber-50 border border-amber-200 rounded-lg p-2"><input id="pl_apply" type="checkbox" checked> Also apply these features &amp; limits (and the new name) to customers currently on this plan (${S.stores.filter(s => s.planName === p.name).length})</label>` : ''}
  </div><div class="flex justify-end gap-2 mt-4"><button class="${BG}" onclick="A.closeModal()">Cancel</button><button class="${BP}" onclick="A.plSave('${id || ''}')">Save Plan</button></div>`, true);
};
A.plSave = id => run(async () => {
  if (!S.isSuper) throw new Error('Super Admin only');
  const name = val('pl_n').trim(), days = Math.floor(num(val('pl_d')));
  if (!name) throw new Error('Plan name required'); if (days < 1) throw new Error('Validity must be at least 1 day');
  if (PLANS.some(x => x.name.toLowerCase() === name.toLowerCase() && x.id !== id)) throw new Error('A plan with this name already exists');
  const old = id ? PLANS.find(x => x.id === id) : null;
  const d = { name, price: Math.max(0, num(val('pl_p'))), days, order: num(val('pl_o')), maxProducts: Math.max(0, Math.floor(num(val('pl_mp')))), maxStaff: Math.max(0, Math.floor(num(val('pl_ms')))), active: chk('pl_a'), features: Object.fromEntries(FEATURES.map(([k]) => [k, chk('pl_f_' + k)])), updatedAt: Date.now(), createdAt: old?.createdAt || Date.now() };
  const b = writeBatch(db); b.set(doc(db, 'plans', id || slugify(name) + '-' + rndStr(3)), d);
  let n = 0;
  if (old && chk('pl_apply')) S.stores.filter(s => s.planName === old.name).slice(0, 220).forEach(s => { n++; b.update(doc(db, 'stores', s.id), { planName: name, features: d.features, maxProducts: d.maxProducts, maxStaff: d.maxStaff }); b.set(doc(db, 'store_directory', s.id), dirFlags(d.features), { merge: true }); });
  await b.commit(); closeModal(); toast('Plan saved' + (n ? ' • ' + n + ' customer(s) updated' : ''));
});

/* ===================== PAYMENTS & INVOICES PAGE ===================== */
const payFiltered = () => { const q = S.payQ.toLowerCase().trim(); return payList().filter(p => (S.payF === 'All' || p.status === S.payF) && (!q || [p.store, p.plan, p.note, p.s?.licenseId, p.s?.ownerName, p.s?.phoneNumber].join(' ').toLowerCase().includes(q))).sort((a, b) => num(b.ts) - num(a.ts)); };
const payChip = s => `<span class="chip ${s === 'Paid' ? 'bg-emerald-100 text-emerald-700' : s === 'Pending' ? 'bg-amber-100 text-amber-700' : 'bg-slate-100 text-slate-600'}">${esc(s)}</span>`;
function payRows(l) {
  return l.map(p => `<tr><td class="whitespace-nowrap">${esc(p.date)}</td><td><b>${esc(p.store)}</b><div class="text-xs text-slate-500">${esc(p.s?.licenseId)}</div></td><td>${esc(p.plan)}<div class="text-xs text-slate-400">${num(p.days)} days • ${p.type === 'renew' ? 'Renewal' : 'New'}</div></td><td class="font-semibold">${money(p.amount)}</td><td>${payChip(p.status)}</td><td class="text-xs max-w-[200px]">${esc(p.note)}</td>
    <td class="whitespace-nowrap">${p.status === 'Pending' ? `<button class="${BGR}" onclick="A.payMark('${p.sid}',${p.idx})">Mark Paid</button> ` : ''}<button class="${BG}" onclick="A.admReceipt('${p.sid}',${p.idx})">🧾 Receipt</button></td></tr>`).join('') || '<tr><td colspan="7" class="text-center text-slate-400 py-8">No payments</td></tr>';
}
PAGES.payments = () => {
  const l = payFiltered(), pend = S.renewReqs.filter(r => r.status === 'pending').sort((a, b) => b.ts - a.ts);
  const html = title('💳 Payments & Invoices', `<button class="${BG}" onclick="A.payCsv()">⬇ CSV / Excel</button>`) + revenueHTML() +
    (pend.length ? card(`<div class="font-semibold mb-2">Pending renewal requests from customers (${pend.length})</div><div class="space-y-2">${pend.map(r => `<div class="flex flex-wrap items-center justify-between gap-2 border rounded-lg p-2 text-sm"><div><b>${esc(r.storeName)}</b> • ${esc(r.planName)} • ${money(r.amount)}<div class="text-xs text-slate-500">Ref: ${esc(r.refNo)} • ${fdt(r.ts)}</div></div><div class="flex gap-2"><button class="${BGR}" data-s="${esc(r.storeId)}" onclick="A.admRenew(this.dataset.s,'${r.id}')">Approve &amp; Renew</button><button class="${BG}" onclick="A.reqDismiss('${r.id}')">Dismiss</button></div></div>`).join('')}</div>`, 'mb-4') : '') +
    card(`<div class="flex flex-wrap items-center gap-2 mb-3">${['All', 'Paid', 'Pending', 'Free / Trial'].map(f => `<button class="sz ${S.payF === f ? 'sel' : ''} !py-1.5" onclick="A.payFilter('${f}')">${f}</button>`).join('')}<input class="${IN} md:w-72 ml-auto" placeholder="🔍 Store / plan / license / phone" value="${esc(S.payQ)}" oninput="A.payQ(this.value)"></div>
    <div class="scroll-x"><table class="tbl"><thead><tr><th>Date</th><th>Store</th><th>Plan</th><th>Amount</th><th>Status</th><th>Note</th><th></th></tr></thead><tbody id="payBody">${payRows(l)}</tbody></table></div><div id="payTot" class="text-sm font-semibold text-right mt-2">Listed total: ${money(sum(l, p => p.amount))}</div>`);
  return { html };
};
A.payFilter = f => { S.payF = f; renderPage(); };
A.payQ = v => { S.payQ = v; const l = payFiltered(); $('#payBody').innerHTML = payRows(l); $('#payTot').textContent = 'Listed total: ' + money(sum(l, p => p.amount)); };
A.payCsv = () => csvDownload('subscription-payments-' + today(), ['Date', 'Store', 'License ID', 'Owner', 'Plan', 'Days', 'Type', 'Amount', 'Status', 'Note'], payFiltered().map(p => [p.date, p.store, p.s?.licenseId, p.s?.ownerName, p.plan, p.days, p.type, p.amount, p.status, p.note]));
A.payMark = (sid, idx) => run(async () => {
  if (!S.isSuper) throw new Error('Super Admin only'); const s = S.stores.find(x => x.id === sid), pays = (s.payments || []).map(p => ({ ...p }));
  if (!pays[idx]) throw new Error('Payment not found'); pays[idx].status = 'Paid';
  const upd = { payments: pays }; if (idx === pays.length - 1) upd.paymentStatus = 'Paid';
  await updateDoc(doc(db, 'stores', sid), upd); toast('Marked as Paid');
});

/* ===================== EXPIRY & RENEWALS PAGE ===================== */
const expList = () => {
  const f = S.exF;
  if (f === 'exp') return S.stores.filter(s => subState(s) === 'expired').sort((a, b) => num(b.expiryMs) - num(a.expiryMs));
  return S.stores.filter(s => subState(s) === 'active' && daysLeft(s) <= num(f)).sort((a, b) => num(a.expiryMs) - num(b.expiryMs));
};
function expRows(l) {
  return l.map(s => { const d = daysLeft(s), st = subState(s);
    return `<tr><td><b>${esc(s.storeName)}</b><div class="text-xs text-slate-500">${esc(s.licenseId)}</div></td><td>${esc(s.ownerName)}</td><td>${esc(s.phoneNumber)}</td><td>${esc(s.planName)}</td><td class="whitespace-nowrap">${esc(s.expiryDate)}</td><td class="font-semibold ${st === 'expired' ? 'text-red-600' : d <= 3 ? 'text-orange-600' : 'text-amber-600'}">${st === 'expired' ? Math.abs(d) + ' day(s) ago' : d + ' day(s) left'}</td>
    <td class="whitespace-nowrap"><button class="${BP}" onclick="A.admRenew('${s.id}')">Renew</button> <a class="${BG}" target="_blank" href="${wa(s.phoneNumber, remindText(s))}">💬 Remind</a>${S.waCfg?.endpoint ? ` <button class="${BG}" onclick="A.remindOne('${s.id}')">📲 Auto-send</button>` : ''}</td></tr>`; }).join('') || '<tr><td colspan="7" class="text-center text-slate-400 py-8">Nothing to show 🎉</td></tr>';
}
PAGES.expiry = () => {
  const l = expList(), tabs = [['7', 'Next 7 days'], ['15', 'Next 15 days'], ['30', 'Next 30 days'], ['exp', 'Expired']];
  const html = title('⏳ Expiry & Renewals', S.waCfg?.endpoint && l.length ? `<button class="${BG}" onclick="A.remindAll()">📲 Send reminder to all listed (${l.length})</button>` : '') +
    `<div class="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-4">${stat('Expiring in 7 days', S.stores.filter(s => subState(s) === 'active' && daysLeft(s) <= 7).length, 'text-orange-600')}${stat('Expired', S.stores.filter(s => subState(s) === 'expired').length, 'text-red-600')}${stat('Active', S.stores.filter(s => subState(s) === 'active').length, 'text-emerald-600')}${stat('Blocked', S.stores.filter(s => subState(s) === 'blocked').length, 'text-slate-600')}</div>` +
    card(`<div class="flex flex-wrap gap-1 mb-3">${tabs.map(([k, t]) => `<button class="sz ${S.exF === k ? 'sel' : ''} !py-1.5" onclick="A.exFilter('${k}')">${t}</button>`).join('')}</div><div class="scroll-x"><table class="tbl"><thead><tr><th>Store</th><th>Customer</th><th>Phone</th><th>Plan</th><th>Expiry</th><th>Status</th><th></th></tr></thead><tbody>${expRows(l)}</tbody></table></div>`);
  return { html };
};
A.exFilter = f => { S.exF = f; renderPage(); };
A.remindOne = id => run(async () => { const s = S.stores.find(x => x.id === id); await waSend(s.phoneNumber, remindText(s)); toast('Reminder sent to ' + s.storeName); });
A.remindAll = () => { const l = expList(); if (!confirm('Send a WhatsApp reminder to ' + l.length + ' customer(s)?')) return; run(async () => { let ok = 0, bad = 0; for (const s of l) { try { await waSend(s.phoneNumber, remindText(s)); ok++; } catch (e) { bad++; } } toast(ok + ' sent' + (bad ? ', ' + bad + ' failed' : ''), bad ? 'err' : 'ok'); }); };

/* ===================== WHATSAPP & OTP API PAGE ===================== */
const WA_TOGGLES = [['otp', '🔑 Buyer Mobile OTP (online store)', 'Buyer mobile verification at checkout. (Owner mobile-OTP login is not available — owners use e-mail + password.)'], ['welcome', '👋 New Subscription & Store Link Welcome Message', 'Sent to the customer right after you create an account'], ['expiry', '⏰ Subscription Expiry Reminder', 'Auto-sent once a day, up to the reminder days before expiry (while this panel is open)'], ['order', '🛒 Online Store Order Notification', 'To the shopkeeper and to the buyer'], ['receipt', '🧾 POS Digital Receipt Share', 'One-tap auto-send button in POS']];
const swHTML = (id, on) => `<label class="relative inline-flex items-center cursor-pointer flex-shrink-0"><input type="checkbox" id="${id}" class="sr-only peer" ${on ? 'checked' : ''}><div class="w-11 h-6 bg-slate-300 peer-checked:bg-indigo-600 rounded-full after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:bg-white after:w-5 after:h-5 after:rounded-full after:transition-all peer-checked:after:translate-x-5"></div></label>`;
PAGES.whatsapp = () => {
  const c = S.waCfg || {}, T = c.toggles || {};
  const html = title('💬 WhatsApp & OTP API', `<button class="${BP}" onclick="A.waSave()">💾 Save Settings</button>`) +
    card(`<div class="font-semibold mb-3">API Configuration</div><div class="grid md:grid-cols-2 gap-3">
      <div><label class="${LBL}">Provider Type</label><select id="wa_pr" class="${IN}">${[['meta', 'Meta Cloud API'], ['custom', 'Custom Gateway'], ['apps_script', 'Apps Script Webhook']].map(([k, l]) => `<option value="${k}" ${c.provider === k ? 'selected' : ''}>${l}</option>`).join('')}</select></div>
      <div><label class="${LBL}">Sender Number (with country code)</label><input id="wa_sn" class="${IN}" value="${esc(c.sender)}" placeholder="919XXXXXXXXX"></div>
      <div class="md:col-span-2"><label class="${LBL}">API Endpoint URL</label><input id="wa_ep" class="${IN}" value="${esc(c.endpoint)}" placeholder="https://graph.facebook.com/v20.0/PHONE_NUMBER_ID/messages  or  https://script.google.com/macros/s/.../exec"></div>
      <div class="md:col-span-2"><label class="${LBL}">API Key / Token</label><input id="wa_key" type="password" autocomplete="new-password" class="${IN}" value="${esc(c.apiKey)}" placeholder="stored in admin_config — readable only by the Super Admin account"></div>
      <div class="md:col-span-2"><label class="${LBL}">Public Relay URL (for OTP &amp; shop-side messages)</label><input id="wa_rl" class="${IN}" value="${esc(c.relay)}" placeholder="Needed only for Meta Cloud API. Leave empty for Custom / Apps Script — the Endpoint above is used."></div></div>
      <div class="mt-3 text-xs bg-amber-50 border border-amber-200 rounded-lg p-2 text-amber-800"><b>Security:</b> the API Key is saved in a Super-Admin-only document and is sent only from this admin panel. Shop owners, staff and customers never receive it — their OTP / order / receipt messages go through the Public Relay URL, whose server holds the key itself.</div>
      <div class="mt-3 flex flex-wrap gap-2 items-end"><div class="flex-1 min-w-[200px]"><label class="${LBL}">Test mobile number</label><input id="wa_tp" class="${IN}" inputmode="tel" autocomplete="off" placeholder="9XXXXXXXXX or 919XXXXXXXXX" value="${esc(WA_TP)}" oninput="A.waTp(this.value)"></div><button class="${BGR}" onclick="A.waTest()">📲 Send Test Message</button><div id="wa_tres" class="hidden w-full"></div></div>`, 'mb-4') +
    card(`<div class="font-semibold mb-3">Automation (On / Off)</div><div class="divide-y">${WA_TOGGLES.map(([k, l, d]) => `<div class="flex items-center justify-between gap-3 py-3"><div><div class="font-semibold text-sm">${l}</div><div class="text-xs text-slate-500">${d}</div></div>${swHTML('wt_' + k, T[k])}</div>`).join('')}</div>`, 'mb-4') +
    card(`<div class="font-semibold mb-2">🔐 Admin 2-Step Verification (optional)</div><div class="flex items-center justify-between gap-3 py-2"><div class="text-sm">Ask for a WhatsApp OTP after the email + password login of this admin panel</div>${swHTML('wa_2fa', c.adminTwoFA)}</div><div class="mt-2"><label class="${LBL}">Admin WhatsApp number</label><input id="wa_ap" class="${IN} md:w-72" value="${esc(c.adminPhone)}" placeholder="919XXXXXXXXX"></div><div class="text-xs text-slate-500 mt-2">Turn this on only after the OTP test works, otherwise you can lock yourself out.</div>`, 'mb-4') +
    `<details class="bg-white rounded-xl border border-slate-200 p-4 text-sm"><summary class="font-semibold cursor-pointer">📘 Relay contract (what your Apps Script / Cloud Function must implement)</summary><div class="mt-3 space-y-2 text-slate-600">
      <p>The app POSTs JSON (<code>Content-Type: text/plain</code>, so no CORS pre-flight) and expects JSON back: <code>{"ok":true}</code> or <code>{"ok":false,"error":"..."}</code>.</p>
      <pre class="bg-slate-100 rounded p-2 text-xs overflow-x-auto">{ action:'send', to:'91XXXXXXXXXX', text:'...', storeId?, kind? }
{ action:'otp_send',   phone, purpose:'buyer' | 'admin_2fa', storeId? }
{ action:'otp_verify', phone, otp, purpose, storeId?, wantToken? }
   → OPTIONAL: "🔎 Find my order" (buyer + wantToken) needs a Cloud Function that returns customToken (claim buyerPhone = last 10 digits). The button stays hidden until public_config/whatsapp has tokenSupport = true.</pre>
      <p>Your relay must generate / expire the OTP (e.g. 5 minutes, max 3 tries), rate-limit requests, and map the phone to the registered owner. OTP verification and custom tokens can only be done safely on a server — never in this browser code.</p></div></details>`;
  return { html };
};
const readWa = () => ({ provider: val('wa_pr'), endpoint: val('wa_ep').trim(), apiKey: val('wa_key').trim(), sender: val('wa_sn').trim(), relay: val('wa_rl').trim(), toggles: Object.fromEntries(WA_TOGGLES.map(([k]) => [k, chk('wt_' + k)])), adminTwoFA: chk('wa_2fa'), adminPhone: val('wa_ap').trim(), updatedAt: Date.now() });
async function saveWa() {
  if (!S.isSuper) throw new Error('Super Admin only'); const c = readWa();
  if (c.endpoint && !/^https:\/\//i.test(c.endpoint)) throw new Error('API Endpoint must start with https://');
  if (c.relay && !/^https:\/\//i.test(c.relay)) throw new Error('Public Relay URL must start with https://');
  if (c.adminTwoFA && (!c.adminPhone || !relayUrl(c))) throw new Error('Admin 2-step needs the admin WhatsApp number and a working endpoint / relay');
  const b = writeBatch(db); b.set(doc(db, 'admin_config', 'whatsapp'), c); b.set(doc(db, 'public_config', 'whatsapp'), { endpoint: relayUrl(c), toggles: c.toggles, updatedAt: c.updatedAt }); await b.commit(); S.waCfg = c; return c;
}
A.waSave = () => run(async () => { await saveWa(); toast('WhatsApp & OTP settings saved'); });
/* ---- Super Admin → "Send Test Message" -------------------------------------------------------
   ROOT CAUSE of "Enter a mobile number for the test": A.waTest was defined TWICE. The store-side WhatsApp page
   (A.waStTest, below it in the file) used the same name and overwrote this one, so the Super Admin button ran the
   store version, which reads #ws_test (not on this screen) → always "empty".  The store version is now A.waStTest.   */
let WA_TP = '';                                                       // keeps the typed test number even when the page re-renders (e.g. after Save)
A.waTp = v => { WA_TP = String(v || ''); };
function waNormTest(raw) {                                            // → digits with country code, or '' when invalid
  let d = String(raw || '').replace(/\D/g, '');
  if (d.length === 11 && d[0] === '0') d = d.slice(1);                // 09563040571  → 9563040571
  if (d.length === 10) d = '91' + d;                                  // 9563040571   → 919563040571
  if (d.length === 12 && d.startsWith('91')) return /^91[6-9]\d{9}$/.test(d) ? d : '';   // 919563040571 stays as it is
  if (d.length >= 11 && d.length <= 15 && !d.startsWith('91')) return d;                 // other country codes are kept
  return '';
}
function waExplain(e, c) {                                            // turn raw errors into "what to fix" messages
  const m = String((e && e.message) || e || ''), meta = c.provider === 'meta', relayEmpty = !String(c.relay || '').trim(), code = e && e.metaCode;
  if (e instanceof TypeError || /failed to fetch|networkerror|load failed/i.test(m)) {
    return 'The browser could not reach the ' + (meta ? 'Meta Cloud API' : 'gateway / relay') + ' (network or CORS block).\n' +
      (meta ? 'Meta\'s API usually cannot be called directly from a web page. ' + (relayEmpty
        ? '"Public Relay URL" is EMPTY — deploy a relay (Apps Script web app, "Who has access: Anyone") that calls Meta with your token, paste its /exec URL into "Public Relay URL", press Save Settings and test again.'
        : 'Check that the Public Relay URL is a deployed web app with access "Anyone" and that it returns JSON.')
        : 'Check that the URL is correct and HTTPS, and that the Apps Script web app / gateway is deployed with access "Anyone" and allows browser (CORS) calls.');
  }
  if (code === 190 || (e && e.status === 401)) return 'Meta rejected the token (code ' + (code || 401) + '): the API Key / Token is wrong or expired. Generate a fresh (permanent) access token in Meta Business → System Users and paste it in "API Key / Token".\n' + m;
  if (code === 131030) return 'Meta says this recipient is not in the allowed list (131030). While the WhatsApp number is in test mode, add the receiving number under Meta → WhatsApp → API Setup → "To", or move the number to production.';
  if (code === 131047) return 'Meta says the 24-hour window is closed (131047): free-text messages only reach people who messaged you in the last 24 hours. Message the business number from this phone first, or send an approved template.';
  if (code === 131026) return 'Meta could not deliver (131026): the number is not on WhatsApp or has blocked the business.\n' + m;
  if (code === 100 || (e && e.status === 404)) return 'Meta says a parameter is invalid (' + (code || 404) + '). Check that the Endpoint is exactly https://graph.facebook.com/vXX.X/PHONE_NUMBER_ID/messages and the Phone Number ID is correct.\n' + m;
  if (/Service error \((401|403)\)/.test(m)) return 'Access denied by the relay (' + m.match(/\((\d+)\)/)[1] + '). Redeploy the Apps Script web app with "Who has access: Anyone".';
  if (/Service error \(404\)/.test(m)) return 'Relay URL not found (404). Copy the web app URL again (it ends with /exec) into "Public Relay URL" / "API Endpoint URL".';
  if (/not configured/i.test(m)) return 'API Endpoint URL is empty. Fill it in, press Save Settings and test again.';
  return m || 'Unknown error';
}
A.waTest = () => run(async () => {
  const box = document.getElementById('wa_tres');
  const out = (ok, text) => {
    if (box) { box.className = 'w-full mt-1 rounded-lg border px-3 py-2 text-sm whitespace-pre-line ' + (ok ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-red-50 text-red-700 border-red-200'); box.textContent = text; }
    toast(ok ? 'Test message sent' : (box ? 'Test failed — details are shown below the button' : text), ok ? 'ok' : 'err');
  };
  const el = document.getElementById('wa_tp') || document.getElementById('ws_test');      // wa_tp = this screen; ws_test only as a fallback if such an input is on screen
  const raw = String((el && el.value) || WA_TP || '').trim();
  if (el && el.value) WA_TP = el.value;
  if (!raw) return out(false, 'Type the test mobile number in the "Test mobile number" box first (10 digits, or 91 + 10 digits).');
  const phone = waNormTest(raw);
  if (!phone) return out(false, '"' + raw + '" is not a valid mobile number. Use a 10-digit Indian mobile starting with 6–9 (9563040571) or the full number with country code (919563040571).');
  const c = readWa();                                                                     // the values currently typed in the form
  if (!c.endpoint) return out(false, 'API Endpoint URL is empty. Fill it in (for Meta: https://graph.facebook.com/vXX.X/PHONE_NUMBER_ID/messages), then test again.');
  if (!c.apiKey && c.provider === 'meta') return out(false, 'API Key / Token is empty. Paste the Meta access token, then test again.');   // Apps Script relays keep the token on their own server
  if (c.provider === 'meta' && !/graph\.facebook\.com\/.+\/messages/i.test(c.endpoint)) return out(false, 'For Meta Cloud API the endpoint must look like https://graph.facebook.com/vXX.X/PHONE_NUMBER_ID/messages');
  try {
    await saveWa();                                                                       // same validation as "Save Settings" — incl. the Admin 2-Step rule
    const r = await waSend(phone, '✅ Test message from ' + (S.store?.storeName || 'RAK-Book') + ' — WhatsApp API is working.');
    const empty = c.provider !== 'meta' && (!r || (typeof r === 'object' && !Object.keys(r).length));
    out(true, '✅ Request accepted for +' + phone + (empty ? '\nThe relay answered without a confirmation — if nothing arrives on the phone, make sure it is deployed with access "Anyone" and returns JSON like {"ok":true}.' : '. Check the phone for the message.'));
  } catch (e) { out(false, waExplain(e, c)); }
});

/* ===================== ADMIN SETTINGS PAGE ===================== */
PAGES.adminset = () => {
  const P = PAYMENT;
  const html = title('⚙ Admin Settings', `<button class="${BP}" onclick="A.sysSave()">💾 Save Settings</button>`) +
    card(`<div class="font-semibold mb-1">Payment &amp; Support details <span class="text-xs font-normal text-slate-500">— shown to customers on their Renew screen (public)</span></div><div class="grid md:grid-cols-2 gap-3 mt-3">
      <div><label class="${LBL}">Support WhatsApp number (with country code)</label><input id="sy_ph" class="${IN} mb-2" value="${esc(P.supportPhone || '')}" placeholder="Customer care phone"><input id="sy_wa" class="${IN}" value="${esc(P.supportWhatsapp)}" placeholder="919XXXXXXXXX"></div>
      <div><label class="${LBL}">UPI ID</label><input id="sy_upi" class="${IN}" value="${esc(P.upiId)}" placeholder="yourname@upi"></div>
      <div class="md:col-span-2"><label class="${LBL}">UPI QR image URL (optional)</label><input id="sy_qr" class="${IN}" value="${esc(P.qrImage)}"></div>
      <div class="md:col-span-2"><label class="${LBL}">Bank details (optional)</label><textarea id="sy_bank" rows="3" class="${IN}">${esc(P.bankInfo)}</textarea></div>
      <div><label class="${LBL}">Show renewal reminder before expiry (days)</label><input id="sy_rd" type="number" min="1" class="${IN}" value="${REMIND_DAYS}"></div></div>`, 'mb-4') +
    card(`<div class="font-semibold mb-2">System</div><div class="grid md:grid-cols-2 gap-3 text-sm"><div><div class="text-xs text-slate-500">Super Admin email</div><div class="font-semibold">${esc(SUPER_ADMIN_EMAIL)}</div></div><div><div class="text-xs text-slate-500">Firebase project</div><div class="font-semibold">${esc(firebaseConfig.projectId)}</div></div><div><div class="text-xs text-slate-500">Subscription plans</div><div class="font-semibold">${PLANS.length} ${S.plansFromDb ? '(saved in database)' : '(built-in defaults)'}</div></div><div><div class="text-xs text-slate-500">Customers</div><div class="font-semibold">${S.stores.length}</div></div></div>
      <div class="flex flex-wrap gap-2 mt-3"><button class="${BG}" onclick="A.go('plans')">Manage plans</button><button class="${BG}" onclick="A.go('whatsapp')">WhatsApp / OTP / 2-step</button>${S.plansFromDb ? '' : `<button class="${BP}" onclick="A.plSeed()">Save default plans to database</button>`}</div>`);
  return { html };
};
A.sysSave = () => run(async () => {
  if (!S.isSuper) throw new Error('Super Admin only');
  const d = { supportPhone: val('sy_ph').trim(), supportWhatsapp: val('sy_wa').replace(/\D/g, ''), upiId: val('sy_upi').trim(), qrImage: val('sy_qr').trim(), bankInfo: val('sy_bank').trim(), remindDays: Math.max(1, Math.floor(num(val('sy_rd'))) || 5), updatedAt: Date.now() };
  await setDoc(doc(db, 'public_config', 'system'), d); Object.assign(PAYMENT, { supportPhone: d.supportPhone, supportWhatsapp: d.supportWhatsapp, upiId: d.upiId, qrImage: d.qrImage, bankInfo: d.bankInfo }); REMIND_DAYS = d.remindDays; toast('Admin settings saved');
});

/* ===================== PUBLIC RECEIPT PAGE  (?store=ID&view=receipt&r=RECEIPT_ID) ===================== */
let RC = null;
A.rcPrint = () => { if (RC) printHTML(invoiceHTML(RC.sale, '80'), '80'); };
async function startReceipt() {
  const msg = (t, m) => { $('#app').innerHTML = `<div class="min-h-screen flex items-center justify-center p-6 text-center"><div><div class="text-5xl mb-2">🧾</div><div class="text-lg font-bold">${t}</div><p class="text-sm text-slate-500 mt-1">${m}</p></div></div>`; };
  const rid = (params.get('r') || '').trim();
  if (!SID || !rid) return msg('Invalid receipt link', 'Please ask the shop for the correct receipt link.');
  $('#app').innerHTML = '<div class="p-10 text-center text-slate-500">Loading receipt…</div>';
  try {
    const d = await getDoc(sdoc('receipts', rid));
    if (!d.exists()) return msg('Receipt not found', 'This receipt link is not valid.');
    RC = d.data(); S.settings = { ...DEF_SETTINGS, ...(RC.store || {}) }; document.title = 'Receipt ' + RC.sale.no + ' — ' + S.settings.storeName;
    $('#app').innerHTML = `<div class="min-h-screen bg-slate-100 py-4 px-2"><div class="max-w-md mx-auto"><div class="flex justify-center mb-3"><button class="${BP}" onclick="A.rcPrint()">🖨 Print / Save as PDF</button></div><div class="bg-white shadow mx-auto overflow-auto" style="width:fit-content;max-width:100%;padding:10px">${invoiceHTML(RC.sale, '80')}</div></div></div>`;
  } catch (e) { console.error(e); msg('Receipt not available', 'This receipt could not be opened right now.'); }
}

/* =====================================================================
   NEW FEATURES: Category • MRP/Discount • Image Zoom • Sales • Filters •
   Edit/Delete • Cash in Hand • Excel Import/Export
   ===================================================================== */

/* ---------- categories ---------- */
const catKey = () => 'cats_' + SID;
const allCats = () => [...new Set([...S.items.map(i => i.category), ...(S.settings.categories || []), ...LS.get(catKey(), [])].map(c => String(c || '').trim()).filter(Boolean))].sort((a, b) => a.localeCompare(b));
const catOptions = cur => `<option value="">— No category —</option>${[...new Set([...allCats(), cur].filter(Boolean))].map(c => `<option value="${esc(c)}" ${c === cur ? 'selected' : ''}>${esc(c)}</option>`).join('')}`;
const catField = (id, cur) => `<div class="flex gap-1"><select id="${id}" class="${IN}">${catOptions(cur)}</select><button type="button" class="${BG} whitespace-nowrap" onclick="A.catNew('${id}')">+ New</button></div>`;
function addCategory(name) {
  name = String(name || '').trim(); if (!name) return '';
  const old = allCats().find(c => c.toLowerCase() === name.toLowerCase()); if (old) return old;
  const list = [...new Set([...(S.settings.categories || []), ...LS.get(catKey(), []), name])];
  LS.set(catKey(), list); S.settings.categories = list;
  setDoc(sdoc('meta', 'settings'), { categories: list }, { merge: true }).catch(e => console.warn('category saved on this device only:', e.message));
  return name;
}
A.catNew = id => {
  const c = addCategory(prompt('New category name (নতুন ক্যাটাগরি):') || ''); if (!c) return;
  const sel = document.getElementById(id);
  if (sel) { sel.innerHTML = catOptions(c); sel.value = c; sel.dispatchEvent(new Event('change')); }
  else renderPage();
  toast('Category added: ' + c);
};

/* ---------- MRP → Selling Price, Discount % ---------- */
const r2 = v => Math.round(v * 100) / 100;
const discOf = (mrp, price) => num(mrp) > 0 && num(price) > 0 && num(price) < num(mrp) ? r2((1 - num(price) / num(mrp)) * 100) : '';
const priceFrom = (mrp, disc) => r2(num(mrp) - num(mrp) * Math.min(100, Math.max(0, num(disc))) / 100);
/* o = {mrp, price, disc, manual}; key = the box the user just typed in */
function linkPrice(o, key) {
  if (key === 'mrp') { if (!o.manual) o.price = num(o.mrp) ? priceFrom(o.mrp, o.disc) : ''; else o.disc = discOf(o.mrp, o.price); }
  else if (key === 'disc') { o.manual = false; if (num(o.mrp)) o.price = priceFrom(o.mrp, o.disc); }
  else if (key === 'price') { o.manual = o.price !== ''; o.disc = discOf(o.mrp, o.price); if (!o.manual && num(o.mrp)) o.price = ''; }
  return o;
}
A.px = (p, key) => {                                    // Add/Edit form (f_) and Quick Add (q_)
  const M = $('#' + p + '_mrp'), D = $('#' + p + '_disc'), P = $('#' + p + '_price'); if (!M || !D || !P) return;
  const o = linkPrice({ mrp: M.value, disc: D.value, price: P.value, manual: P.dataset.manual === '1' }, key);
  if (key !== 'disc') D.value = o.disc;
  if (key !== 'price') P.value = o.price;
  P.dataset.manual = o.manual ? '1' : '';
};
A.vfPx = (c, i, key, value) => {                        // variant rows
  const v = VF[c].variants[i]; if (!v) return;
  if (v.disc === undefined) { v.disc = discOf(v.mrp, v.price); v.manual = num(v.price) > num(v.mrp) && num(v.mrp) > 0; }
  v[key] = value; linkPrice(v, key);
  ['mrp', 'disc', 'price'].filter(k => k !== key).forEach(k => { const e = $('#vf_' + c + '_' + i + '_' + k); if (e) e.value = v[k] || ''; });
};

/* ---------- image lightbox ---------- */
function closeZoom() { const z = $('#zoom'); if (z) z.remove(); }
function openZoom(src) {
  closeZoom();
  const z = document.createElement('div'); z.id = 'zoom'; z.title = 'Click or press Esc to close';
  z.innerHTML = `<img src="${esc(src)}" alt=""><button type="button" aria-label="Close">&times;</button>`;
  z.onclick = closeZoom; document.body.appendChild(z);
}
document.addEventListener('click', e => { const t = e.target.closest && e.target.closest('img[data-zoom]'); if (t) { e.preventDefault(); e.stopPropagation(); openZoom(t.currentSrc || t.src); } }, true);
window.addEventListener('keydown', e => { if (!$('#zoom')) return; e.stopImmediatePropagation(); e.preventDefault(); if (e.key === 'Escape') closeZoom(); }, true);

/* ---------- POS: memo number + date ---------- */
function nextNo(date) {
  let n = 0;                                                    // continues from the highest serial ever used, so it never restarts on a new date
  S.sales.forEach(s => { const m = /^INV\d*-(\d+)$/i.exec(String(s.no || '').trim()); if (m) n = Math.max(n, parseInt(m[1], 10) || 0); });
  return 'INV-' + String(n + 1).padStart(4, '0');
}
function posMetaHTML() {
  const p = S.pos, d = p.date || today();
  return `<div class="flex items-center gap-2"><label class="text-xs font-bold text-slate-600 whitespace-nowrap">Memo No</label><input id="posMemo" class="${IN} !py-1.5 !w-48 font-mono" value="${esc(p.memo || nextNo(d))}" autocomplete="off" onfocus="this.select()" oninput="A.posMeta('memo',this.value)" onblur="if(!this.value.trim())this.value=this.placeholder" placeholder="${esc(nextNo(d))}"></div>
  <div class="flex items-center gap-2"><label class="text-xs font-bold text-slate-600">Date</label><input id="posDate" type="date" class="${IN} !py-1.5 !w-44" value="${d}" onchange="A.posMeta('date',this.value)"></div>
  ${p.date && p.date !== today() ? '<span class="chip bg-amber-100 text-amber-800">⚠ Not today’s date</span>' : ''}
  ${p.editId ? `<span class="chip bg-red-100 text-red-700">✏️ Editing saved bill</span><button class="${BR} !py-1" onclick="A.posClear()">Stop editing</button>` : ''}`;
}
A.posMeta = (k, v) => { S.pos[k] = k === 'memo' ? v : (v === today() ? '' : v); if (k === 'date') { const m = $('#posMeta'); if (m) m.innerHTML = posMetaHTML(); } };
/* stock available to this bill = current stock + what the bill being edited had already taken */
const availStock = (itemId, key) => S.items.find(x => x.id === itemId)?.noStock ? 99999 : num(S.items.find(x => x.id === itemId)?.sizeStock?.[key]) + num(S.pos.orig?.[itemId + '|' + key]);

/* ---------- Sales / Bills: edit & delete ---------- */
const hasReturns = id => S.returns.some(r => r.saleId === id);
function saleGuard(id) {
  const s = S.sales.find(x => x.id === id); if (!s) throw new Error('Bill not found');
  if (!isOwner()) throw new Error('Only the shop owner can edit or delete a saved bill');
  if (s.source === 'online') throw new Error('Online order bills cannot be edited or deleted here');
  if (hasReturns(id)) throw new Error('This bill has a return / exchange entry — it cannot be edited or deleted');
  return s;
}
const forgetReceipt = async id => {
  const mk = 'rcptMap_' + SID, map = LS.get(mk, {}); if (!map[id]) return;
  await deleteDoc(sdoc('receipts', map[id])).catch(() => { }); delete map[id]; LS.set(mk, map);
};
A.saleEdit = id => {
  let s; try { s = saleGuard(id); } catch (e) { return toast(e.message, 'err'); }
  if (!can('canCreateBill')) return toast('No permission to bill', 'err');
  if (S.pos.cart.length && !confirm('The current POS cart will be cleared to edit this bill. Continue?')) return;
  const orig = {}; s.lines.forEach(l => { const k = l.itemId + '|' + l.size; orig[k] = num(orig[k]) + num(l.qty) + num(l.free); });
  Object.assign(S.pos, {
    editId: id, orig, memo: s.no, date: s.date, cust: s.customerId || '', billDisc: num(s.billDisc), discType: '₹', exch: num(s.exchAdj), tendered: 0, payMode: 'Multi',
    pay: { cash: num(s.payments?.cash), upi: num(s.payments?.upi), card: num(s.payments?.card) }, charges: (s.charges || []).map(x => ({ ...x })),
    cart: s.lines.map(l => ({ itemId: l.itemId, size: l.size, qty: num(l.qty), free: num(l.free), name: l.name, vlabel: l.vlabel, price: num(l.price), mrp: num(l.mrp), dtxt: num(l.disc) ? String(l.disc) : '' }))
  });
  closeModal(); A.go('pos');
};
A.saleDel = id => run(async () => {
  const s = saleGuard(id);
  if (!confirm('Delete bill ' + s.no + ' (' + money(s.total) + ')?\nStock will be added back and the customer due will be reduced.')) return;
  const b = writeBatch(db);
  s.lines.forEach(l => { const it = S.items.find(x => x.id === l.itemId); if (it) stockOp(b, it, l.size, num(l.qty) + num(l.free)); });
  if (num(s.payments?.due) && S.customers.some(c => c.id === s.customerId)) b.update(sdoc('customers', s.customerId), { due: increment(-num(s.payments.due)) });
  b.delete(sdoc('sales', id));
  await b.commit(); await forgetReceipt(id); toast('Bill deleted');
});

/* ---------- shared search + date range bar ---------- */
const FL = {};                                          // key -> function that returns the table rows
const flt = k => (S.flt[k] = S.flt[k] || { q: '', from: '', to: '' });
const inRange = (k, date) => { const f = flt(k); return (!f.from || String(date) >= f.from) && (!f.to || String(date) <= f.to); };
const hit = (k, ...v) => { const q = flt(k).q.trim().toLowerCase(); return !q || v.join(' ').toLowerCase().includes(q); };
function fbar(k, ph, dates = true) {
  const f = flt(k);
  return `<div class="flex flex-wrap gap-2 items-end mb-3"><div class="flex-1 min-w-[180px] max-w-xs"><label class="${LBL}">Search</label><input class="${IN}" placeholder="🔍 ${ph}" value="${esc(f.q)}" oninput="A.fq('${k}',this.value)"></div>
  ${dates ? `<div><label class="${LBL}">From</label><input type="date" class="${IN}" value="${f.from}" onchange="A.fd('${k}','from',this.value)"></div><div><label class="${LBL}">To</label><input type="date" class="${IN}" value="${f.to}" onchange="A.fd('${k}','to',this.value)"></div><button class="${BG}" onclick="A.fd('${k}','today')">Today</button><button class="${BG}" onclick="A.fd('${k}','all')">All</button>` : ''}</div>`;
}
const ftable = (k, head, rows) => { FL[k] = rows; return `<div class="scroll-x"><table class="tbl"><thead><tr>${head.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody id="fl_${k}">${rows()}</tbody></table></div>`; };
const noRows = n => `<tr><td colspan="${n}" class="text-center py-6 text-slate-400">No records found</td></tr>`;
A.fq = (k, v) => { flt(k).q = v; const b = $('#fl_' + k); if (b && FL[k]) b.innerHTML = FL[k](); };
A.fd = (k, what, v) => { const f = flt(k); if (what === 'today') f.from = f.to = today(); else if (what === 'all') f.from = f.to = ''; else f[what] = v; renderPage(); };
const editBtn = fn => `<button class="${BG}" title="Edit" onclick="${fn}">✏️</button>`;
const delBtn = fn => can('canDeleteRecords') ? ` <button class="${BR}" title="Delete" onclick="${fn}">🗑</button>` : '';

PAGES.sales = () => {
  const list = () => S.sales.filter(s => inRange('sales', s.date) && hit('sales', s.no, s.customerName, s.customerPhone)).sort((a, b) => b.ts - a.ts);
  const rows = () => {
    const l = list(); if (!l.length) return noRows(8);
    return `<tr class="bg-indigo-50 font-bold"><td>${l.length} bill(s)</td><td></td><td>${money(sum(l, s => s.total))}</td><td>${money(sum(l, s => s.payments?.cash))}</td><td>${money(sum(l, s => num(s.payments?.upi) + num(s.payments?.card)))}</td><td class="text-red-600">${money(sum(l, s => s.payments?.due))}</td><td></td><td></td></tr>` +
      l.slice(0, 300).map(s => `<tr><td><b>${esc(s.no)}</b><div class="text-xs text-slate-400">${fdt(s.ts)}</div></td><td>${esc(s.customerName)}<div class="text-xs text-slate-400">${esc(s.customerPhone)}</div></td><td class="font-semibold">${money(s.total)}</td><td>${money(s.payments?.cash)}</td><td>${money(num(s.payments?.upi) + num(s.payments?.card))}</td><td class="${num(s.payments?.due) ? 'text-red-600' : ''}">${money(s.payments?.due)}</td><td>${esc(s.payMode || '')}</td>
      <td class="whitespace-nowrap"><button class="${BG}" title="Preview / Print" onclick="A.invPreview('${s.id}')">👁</button> ${isOwner() ? editBtn(`A.saleEdit('${s.id}')`) + delBtn(`A.saleDel('${s.id}')`) : ''}</td></tr>`).join('');
  };
  return { html: title('🧾 Sales / Bills') + card(fbar('sales', 'Memo no / customer / phone') + ftable('sales', ['Memo No', 'Customer', 'Total', 'Cash', 'UPI / Card', 'Due', 'Mode', ''], rows)) };
};

/* ---------- customers & suppliers: edit ---------- */
A.partyEdit = (kind, id) => {
  const c = kind === 'customers', x = S[kind].find(r => r.id === id); if (!x) return;
  const f = (i, l, v, t = 'text') => `<div><label class="${LBL}">${l}</label><input id="${i}" type="${t}" class="${IN}" value="${esc(v)}"></div>`;
  modal(c ? 'Edit Customer' : 'Edit Supplier', `<div class="space-y-3">${f('pt_n', 'Name *', x.name)}${f('pt_p', 'Phone', x.phone)}${c ? f('pt_a', 'Address', x.address) + f('pt_pin', 'Pin Code', x.pin) + f('pt_b', 'Due (বাকি) ₹', num(x.due), 'number') : f('pt_b', 'Balance we owe ₹', num(x.balance), 'number')}</div>
  <div class="flex justify-end gap-2 mt-4"><button class="${BG}" onclick="A.closeModal()">Cancel</button><button class="${BP}" onclick="A.partySave('${kind}','${id}')">Save</button></div>`);
};
A.partySave = (kind, id) => run(async () => {
  const c = kind === 'customers', x = S[kind].find(r => r.id === id), name = val('pt_n').trim(); if (!name) throw new Error('Name required');
  const d = { name, phone: val('pt_p').trim() }, k = c ? 'due' : 'balance', delta = num(val('pt_b')) - num(x[k]);
  if (c) Object.assign(d, { address: val('pt_a').trim(), pin: val('pt_pin').trim() });
  if (delta) d[k] = increment(delta);
  await updateDoc(sdoc(kind, id), d); closeModal(); toast('Saved');
});

PAGES.suppliers = () => {
  const rows = () => S.suppliers.filter(s => hit('sup', s.name, s.phone)).sort((a, b) => a.name.localeCompare(b.name)).map(s => `<tr><td><b>${esc(s.name)}</b></td><td>${esc(s.phone)}</td><td class="${num(s.balance) > 0 ? 'text-red-600 font-semibold' : ''}">${money(s.balance)}</td><td class="whitespace-nowrap"><button class="${BP}" onclick="A.purForm('${s.id}')">+ Purchase</button> <button class="${BG}" onclick="A.supPayForm('${s.id}')">Pay</button> <button class="${BG}" onclick="A.supLedger('${s.id}')">Ledger</button> <button class="${BG}" onclick="A.supPayHist('${s.id}')">🕘 Payments</button> ${can('canViewSuppliers') ? editBtn(`A.partyEdit('suppliers','${s.id}')`) : ''}${delBtn(`A.del('suppliers','${s.id}')`)}</td></tr>`).join('') || noRows(4);
  return { html: title('Suppliers (মহাজন)', `${can('canCreateEditStock') ? `<button class="${BP}" onclick="A.supForm()">+ Supplier</button>` : ''}<button class="${BG}" onclick="A.go('purchase')">📥 Purchase Entry</button>${ioButtons('suppliers')}`) +
    card(`<div class="mb-2 text-sm">Total payable: <b class="text-red-600">${money(sum(S.suppliers, s => s.balance))}</b></div>` + fbar('sup', 'Supplier name / phone', false) + ftable('sup', ['Supplier', 'Phone', 'Balance (we owe)', ''], rows)) };
};

/* ---------- payments received / paid: edit & delete ---------- */
const PAYK = { due: { col: 'dues_payments', list: 'duePays', party: 'customers', ref: 'customerId', bal: 'due' }, sup: { col: 'supplier_payments', list: 'supPays', party: 'suppliers', ref: 'supplierId', bal: 'balance' } };
const partyName = (K, p) => S[K.party].find(x => x.id === p[K.ref])?.name || p.name || '-';
A.payEdit = (t, id) => {
  const K = PAYK[t], p = S[K.list].find(x => x.id === id); if (!p) return;
  modal('Edit payment — ' + esc(partyName(K, p)), `<div class="space-y-3"><div><label class="${LBL}">Date</label><input id="py_d" type="date" class="${IN}" value="${p.date}"></div><div><label class="${LBL}">Amount ₹</label><input id="py_a" type="number" class="${IN}" value="${num(p.amount)}"></div><div><label class="${LBL}">Mode</label><select id="py_m" class="${IN}">${['Cash', 'UPI', 'Card'].map(m => `<option ${p.mode === m ? 'selected' : ''}>${m}</option>`).join('')}</select></div></div>
  <div class="flex justify-end gap-2 mt-4"><button class="${BG}" onclick="A.closeModal()">Cancel</button><button class="${BP}" onclick="A.paySave('${t}','${id}')">Save</button></div>`);
};
const canPay = () => isOwner();
A.paySave = (t, id) => run(async () => {
  if (!canPay(t)) throw new Error('No permission');
  const K = PAYK[t], p = S[K.list].find(x => x.id === id), a = num(val('py_a')); if (a <= 0) throw new Error('Enter amount');
  const b = writeBatch(db), date = val('py_d') || p.date;
  b.update(sdoc(K.col, id), { amount: a, mode: val('py_m'), date, ts: date === p.date ? p.ts : new Date(date + 'T12:00:00').getTime() });
  if (a !== num(p.amount) && S[K.party].some(x => x.id === p[K.ref])) b.update(sdoc(K.party, p[K.ref]), { [K.bal]: increment(num(p.amount) - a) });
  await b.commit(); closeModal(); toast('Payment updated');
});
A.payDel = (t, id) => run(async () => {
  if (!isOwner()) throw new Error('Only the shop owner can delete a payment');
  const K = PAYK[t], p = S[K.list].find(x => x.id === id); if (!p || !confirm('Delete this payment of ' + money(p.amount) + '? The balance will be added back.')) return;
  const b = writeBatch(db); b.delete(sdoc(K.col, id));
  if (S[K.party].some(x => x.id === p[K.ref])) b.update(sdoc(K.party, p[K.ref]), { [K.bal]: increment(num(p.amount)) });
  await b.commit(); toast('Payment deleted');
});

/* ---------- purchases: list, edit, delete ---------- */
function purchaseTable() {
  const rows = () => {
    const l = S.purchases.filter(p => inRange('pur', p.date) && hit('pur', p.supplierName, p.billNo, p.note, ...p.lines.map(x => x.name))).sort((a, b) => b.date.localeCompare(a.date) || b.ts - a.ts);
    if (!l.length) return noRows(8);
    return `<tr class="bg-emerald-50 font-bold"><td>${l.length} bill(s)</td><td></td><td></td><td>${money(sum(l, p => p.total))}</td><td>${money(sum(l, p => p.paid))}</td><td></td><td class="text-red-600">${money(sum(l, p => num(p.total) - num(p.paid)))}</td><td></td></tr>` +
      l.slice(0, 300).map(p => `<tr><td>${esc(p.date)}</td><td>${esc(p.supplierName)}</td><td>${esc(p.billNo)}</td><td class="font-semibold">${money(p.total)}</td><td>${money(p.paid)}</td><td>${esc(p.payMode)}</td><td class="${num(p.total) - num(p.paid) > 0 ? 'text-red-600' : ''}">${money(num(p.total) - num(p.paid))}</td>
      <td class="whitespace-nowrap"><button class="${BG}" title="Barcode labels" onclick="A.peBcOf('${p.id}')">🏷</button> ${isOwner() ? editBtn(`A.peEdit('${p.id}')`) + delBtn(`A.peDel('${p.id}')`) : ''}</td></tr>`).join('');
  };
  return fbar('pur', 'Supplier / bill no / product') + ftable('pur', ['Date', 'Supplier', 'Bill no', 'Total', 'Paid', 'Mode', 'Due', ''], rows);
}
const oldPayments = p => p.payments || { cash: p.payMode === 'Cash' ? num(p.paid) : 0, upi: p.payMode === 'UPI' ? num(p.paid) : 0, card: p.payMode === 'Card' ? num(p.paid) : 0 };
const lineQtyMap = (lines, m = {}, sign = 1) => { lines.forEach(l => { const k = l.itemId + '|' + l.size; m[k] = num(m[k]) + sign * (num(l.qty) + num(l.free)); }); return m; };
function applyStock(b, delta) {
  Object.entries(delta).forEach(([k, d]) => {
    const [id, size] = k.split('|'), it = S.items.find(x => x.id === id); if (!it || !d) return;
    if (num(it.sizeStock?.[size]) + d < 0) throw new Error(`${it.name} (${vLabel(it, size)}): stock would go below 0 — part of this purchase is already sold`);
    stockOp(b, it, size, d);
  });
}
A.peEdit = id => {
  const p = S.purchases.find(x => x.id === id); if (!p) return;
  if (!isOwner()) return toast('Only the shop owner can edit a saved purchase', 'err');
  if (PE.lines.length && !confirm('The products now on the Purchase Entry page will be cleared. Continue?')) return;
  const pay = oldPayments(p);
  Object.assign(PE, { editId: id, supplier: p.supplierId, billNo: p.billNo || '', date: p.date, note: p.note || '', q: '', pay: { cash: num(pay.cash), upi: num(pay.upi), card: num(pay.card) },
    lines: p.lines.map(l => ({ itemId: l.itemId, size: l.size, qty: num(l.qty), free: num(l.free), cost: num(l.cost), mrp: num(l.mrp), price: num(l.price), disc: discOf(l.mrp, l.price) })) });
  closeModal(); A.go('purchase');
};
A.peDel = id => run(async () => {
  if (!isOwner()) throw new Error('Only the shop owner can delete a purchase');
  const p = S.purchases.find(x => x.id === id); if (!p) return;
  if (!confirm('Delete this purchase of ' + money(p.total) + '?\nThe stock it added will be removed and the supplier balance adjusted.')) return;
  const b = writeBatch(db); applyStock(b, lineQtyMap(p.lines, {}, -1));
  const due = num(p.total) - num(p.paid);
  if (due && S.suppliers.some(s => s.id === p.supplierId)) b.update(sdoc('suppliers', p.supplierId), { balance: increment(-due) });
  b.delete(sdoc('purchases', id)); await b.commit(); closeModal(); toast('Purchase deleted');
});

/* ---------- Expenses & Cashbook ---------- */
const purCashOf = p => purCash(p);
function cashMap() {
  const m = {}, at = d => (m[d] = m[d] || { sales: 0, due: 0, sup: 0, exp: 0, pur: 0, ret: 0 });
  S.sales.forEach(s => at(s.date).sales += num(s.payments?.cash));
  S.duePays.forEach(p => { if (p.mode === 'Cash') at(p.date).due += num(p.amount); });
  S.supPays.forEach(p => { if (p.mode === 'Cash') at(p.date).sup += num(p.amount); });
  S.expenses.forEach(e => { if (e.mode === 'Cash') at(e.date).exp += num(e.amount); });
  S.purchases.forEach(p => at(p.date).pur += purCashOf(p));
  S.returns.forEach(r => { if (r.mode === 'Cash') at(r.date).ret += num(r.refund); });
  // COD cash collected by a delivery boy is NOT in the drawer until the shop settles with him: remove it from the delivery day, add what was actually received on the settlement day
  (S.orders || []).forEach(o => { if (o.dispatchedAt && o.assignedDeliveryBoyId && o.status === 'Delivered' && o.finalized && !o.billedInPos && o.payMode === 'Cash') at(o.deliveredDate || today()).sales -= Math.min(num(o.total), num(o.collected)); });
  (S.settles || []).forEach(x => { at(x.date).sales += (x.cashBook !== undefined ? num(x.cashBook) : num(x.received)); });
  return m;
}
const ZERO = { sales: 0, due: 0, sup: 0, exp: 0, pur: 0, ret: 0 };
const netOf = c => c.sales + c.due - c.sup - c.exp - c.pur - c.ret;
/* opening cash = last manually set opening on/before the date, carried forward day by day */
function openingCash(d, m = cashMap()) {
  const set = Object.keys(S.cash).filter(k => k <= d).sort().pop();
  let k = set || Object.keys(m).filter(x => x && x < d).sort()[0];
  if (!k) return 0;
  let v = set ? num(S.cash[set].opening) : 0;
  for (let n = 0; k < d && n < 5000; n++, k = addDays(k, 1)) v += netOf(m[k] || ZERO);
  return r2(v);
}
const closingCash = (d, m = cashMap()) => r2(openingCash(d, m) + netOf(m[d] || ZERO));

function cashbookHTML() {
  const d = S.cashDate, m = cashMap(), c = m[d] || ZERO, op = openingCash(d, m), cl = closingCash(d, m), sales = S.sales.filter(s => s.date === d), f = flt('cash');
  const from = f.from || addDays(d, -6), to = f.to || d, days = [];
  for (let k = to, n = 0; k >= from && n < 366; n++, k = addDays(k, -1)) days.push(k);
  return card(`<div class="flex flex-wrap gap-2 items-end mb-4"><div><label class="${LBL}">Date</label><input type="date" class="${IN}" value="${d}" onchange="A.cashDate(this.value)"></div><button class="${BG}" onclick="A.cashDate('${addDays(d, -1)}')">◀</button><button class="${BG}" onclick="A.cashDate('${addDays(d, 1)}')">▶</button><button class="${BG}" onclick="A.cashDate('')">Today</button>${can('canManageExpenses') ? `<button class="${BG}" onclick="A.openingForm()">Set Opening Cash</button>` : ''}</div>
  <div class="rounded-xl bg-indigo-600 text-white text-center py-4 mb-3"><div class="text-xs opacity-90">💰 Cash in Hand (হাতে নগদ) — ${esc(d)}</div><div class="text-3xl md:text-4xl font-extrabold">${money(cl)}</div></div>
  <div class="grid grid-cols-2 md:grid-cols-4 gap-3">${stat('Opening Cash', money(op))}${stat('+ Cash Sales', money(c.sales), 'text-emerald-600')}${stat('+ Customer Received (cash)', money(c.due), 'text-emerald-600')}${stat('− Supplier Payment (cash)', money(c.sup), 'text-red-600')}
  ${stat('− Expenses (cash)', money(c.exp), 'text-red-600')}${stat('− Purchases paid in cash', money(c.pur), 'text-red-600')}${stat('− Return refunds (cash)', money(c.ret), 'text-red-600')}${stat('Total Sales (all modes)', money(sum(sales, s => s.total)), 'text-indigo-700', sales.length + ' bill(s)')}
  ${stat('UPI / Card received', money(sum(sales, s => num(s.payments?.upi) + num(s.payments?.card)) + sum(S.duePays.filter(p => p.date === d && p.mode !== 'Cash'), p => p.amount)), 'text-sky-700', 'not part of cash in hand')}${stat('Due given today (বাকি)', money(sum(sales, s => s.payments?.due)), 'text-orange-600', 'not received yet')}</div>`, 'mb-4') +
    card(`<div class="flex flex-wrap gap-2 items-end mb-3"><div class="font-semibold mr-2">Date range summary</div><div><label class="${LBL}">From</label><input type="date" class="${IN}" value="${from}" onchange="A.fd('cash','from',this.value)"></div><div><label class="${LBL}">To</label><input type="date" class="${IN}" value="${to}" onchange="A.fd('cash','to',this.value)"></div></div>
  <div class="scroll-x"><table class="tbl"><thead><tr><th>Date</th><th>Opening</th><th>Cash in</th><th>Cash out</th><th>Cash in Hand</th></tr></thead><tbody>${days.map(k => { const x = m[k] || ZERO, o = openingCash(k, m); return `<tr><td><button class="text-indigo-700 underline" onclick="A.cashDate('${k}')">${k}</button></td><td>${money(o)}</td><td class="text-emerald-700">${money(x.sales + x.due)}</td><td class="text-red-600">${money(x.sup + x.exp + x.pur + x.ret)}</td><td class="font-bold">${money(o + netOf(x))}</td></tr>`; }).join('') || noRows(5)}</tbody></table></div>`);
}
function paymentTable(t) {
  const K = PAYK[t], key = 'pay_' + t;
  const rows = () => {
    const l = S[K.list].filter(p => inRange(key, p.date) && hit(key, partyName(K, p), p.mode)).sort((a, b) => b.ts - a.ts);
    if (!l.length) return noRows(5);
    return `<tr class="bg-slate-50 font-bold"><td>${l.length} entry</td><td></td><td></td><td>${money(sum(l, p => p.amount))}</td><td></td></tr>` + l.slice(0, 300).map(p => `<tr><td>${esc(p.date)}</td><td>${esc(partyName(K, p))}</td><td>${esc(p.mode)}</td><td class="font-semibold">${money(p.amount)}</td><td class="whitespace-nowrap">${canPay(t) ? editBtn(`A.payEdit('${t}','${p.id}')`) : ''}${canPay(t) ? delBtn(`A.payDel('${t}','${p.id}')`) : ''}</td></tr>`).join('');
  };
  return fbar(key, 'Name / mode') + ftable(key, ['Date', t === 'due' ? 'Customer' : 'Supplier', 'Mode', 'Amount', ''], rows);
}
PAGES.expenses = () => {
  const tabs = `<div class="flex flex-wrap gap-2 mb-3">${[['exp', 'Expenses'], ['cash', 'Daily Cashbook / Cash in Hand'], ['pay', 'Payments (Received / Paid)'], ['pur', 'Purchases']].map(([k, l]) => `<button class="sz ${S.expTab === k ? 'sel' : ''} !py-2 !px-4" onclick="A.expTab('${k}')">${l}</button>`).join('')}</div>`;
  if (S.expTab === 'pur') return { html: title('Purchases (linked with Cashbook & Supplier Due)', can('canViewSuppliers') ? `<button class="${BP}" onclick="A.go('purchase')">📥 Purchase Entry</button>` : '') + tabs + card(purchaseTable()) };
  if (S.expTab === 'cash') return { html: title('Daily Cashbook') + tabs + cashbookHTML() };
  if (S.expTab === 'pay') return { html: title('Payments') + tabs + card('<div class="font-semibold mb-2">Customer Received (কাস্টমার রিসিভ)</div>' + paymentTable('due'), 'mb-4') + card('<div class="font-semibold mb-2">Supplier Payment (মহাজন পেমেন্ট)</div>' + paymentTable('sup')) };
  const rows = () => {
    const l = S.expenses.filter(e => inRange('exp', e.date) && hit('exp', e.title, e.category, e.mode)).sort((a, b) => b.date.localeCompare(a.date) || b.ts - a.ts);
    if (!l.length) return noRows(6);
    return `<tr class="bg-red-50 font-bold"><td>${l.length} entry</td><td></td><td></td><td></td><td>${money(sum(l, e => e.amount))}</td><td></td></tr>` + l.slice(0, 300).map(e => `<tr><td>${esc(e.date)}</td><td>${esc(e.title)}</td><td>${esc(e.category)}</td><td>${esc(e.mode)}</td><td class="font-semibold">${money(e.amount)}</td><td class="whitespace-nowrap">${isOwner() ? editBtn(`A.expForm('${e.id}')`) : ''}${delBtn(`A.del('expenses','${e.id}')`)}</td></tr>`).join('');
  };
  return { html: title('Daily Shop Expenses', can('canManageExpenses') ? `<button class="${BP}" onclick="A.expForm()">+ Expense</button>` : '') + tabs + card(fbar('exp', 'Title / category / mode') + ftable('exp', ['Date', 'Title', 'Category', 'Mode', 'Amount', ''], rows)) };
};
A.expForm = id => {
  const e = (id && S.expenses.find(x => x.id === id)) || { title: '', amount: '', mode: 'Cash', category: 'Rent', date: today() };
  const opt = (l, cur) => [...new Set([...l, cur])].map(o => `<option ${o === cur ? 'selected' : ''}>${esc(o)}</option>`).join('');
  modal(id ? 'Edit Expense' : 'Add Expense', `<div class="space-y-3"><div><label class="${LBL}">Title *</label><input id="ex_t" class="${IN}" value="${esc(e.title)}" placeholder="Tea, electricity, rent, packing..."></div><div class="grid grid-cols-2 gap-3"><div><label class="${LBL}">Amount ₹ *</label><input id="ex_a" type="number" class="${IN}" value="${e.amount}"></div><div><label class="${LBL}">Mode</label><select id="ex_m" class="${IN}">${opt(['Cash', 'UPI', 'Card'], e.mode)}</select></div><div><label class="${LBL}">Category</label><select id="ex_c" class="${IN}">${opt(['Rent', 'Salary', 'Electricity', 'Transport', 'Packing', 'Food/Tea', 'Other'], e.category)}</select></div><div><label class="${LBL}">Date</label><input id="ex_d" type="date" class="${IN}" value="${e.date}"></div></div></div><div class="flex justify-end gap-2 mt-4"><button class="${BG}" onclick="A.closeModal()">Cancel</button><button class="${BP}" onclick="A.expSave('${id || ''}')">Save</button></div>`);
};
A.expSave = id => run(async () => {
  if (!can('canManageExpenses')) throw new Error('No permission');
  const a = num(val('ex_a')), t = val('ex_t').trim(); if (!t || a <= 0) throw new Error('Title and amount required');
  const d = { title: t, amount: a, mode: val('ex_m'), category: val('ex_c'), date: val('ex_d') || today() };
  if (id) await updateDoc(sdoc('expenses', id), d); else await addDoc(scol('expenses'), { ...d, ts: Date.now(), by: S.user.name });
  closeModal(); toast('Expense saved');
});

/* ---------- Excel / CSV import & export ---------- */
const IO_LABEL = { items: 'Products', customers: 'Customers', suppliers: 'Suppliers' };
const ioButtons = kind => `<button class="${BG}" onclick="A.ioOpen('${kind}')">⬆⬇ Excel Import / Export</button>`;
function ioHead(kind) {
  if (kind === 'customers') return ['Name', 'Phone', 'Address', 'Pin Code', 'Due'];
  if (kind === 'suppliers') return ['Name', 'Phone', 'Balance'];
  return ['Name', 'Category', 'Brand', 'Color', 'Barcode', ...(can('canViewCostPrice') ? ['Cost Price', 'Wholesale Price'] : []), 'MRP', 'Discount %', 'Selling Price', 'GST %', 'Online Store', ...SIZES.map(s => 'Stock ' + s), 'Variants', 'Description'];
}
const vtext = it => variantsOf(it).map(v => [v.type === 'Custom' ? 'Custom:' + v.cname : v.type, v.value, num(v.mrp), num(v.price), can('canViewCostPrice') ? num(v.cost) : '', num(it.sizeStock?.[v.id]), v.barcode].join('|')).join(' ; ');
function ioRows(kind) {
  if (kind === 'customers') return S.customers.map(c => [c.name, c.phone || '', c.address || '', c.pin || '', num(c.due)]);
  if (kind === 'suppliers') return S.suppliers.map(s => [s.name, s.phone || '', num(s.balance)]);
  return S.items.map(i => [i.name, i.category || '', i.brand || '', i.color || '', i.sku || '', ...(can('canViewCostPrice') ? [num(i.cost), num(i.wholesale)] : []), num(i.mrp), discOf(i.mrp, i.price), num(i.price), num(i.gst), i.showOnline ? 'Yes' : 'No', ...SIZES.map(s => num(i.sizeStock?.[s])), vtext(i), i.desc || '']);
}
const ioSample = kind => {
  if (kind === 'customers') return [['Rahul Das', '9876543210', 'Main Road', '734001', 0]];
  if (kind === 'suppliers') return [['ABC Textiles', '9800000000', 0]];
  const row = { Name: 'Cotton Shirt', Category: 'Shirt', Brand: 'ABC', Color: 'Blue', Barcode: '', 'Cost Price': 300, 'Wholesale Price': 400, MRP: 799, 'Discount %': 20, 'Selling Price': '', 'GST %': 5, 'Online Store': 'No', 'Stock M': 5, 'Stock L': 3, Variants: '', Description: '' };
  return [ioHead(kind).map(h => row[h] ?? 0)];
};
function ioDownload(name, head, rows, type) {
  if (type === 'csv') return csvDownload(name, head, rows);
  if (!window.XLSX) return toast('Excel library did not load — check internet, or use CSV', 'err');
  const ws = XLSX.utils.aoa_to_sheet([head, ...rows]); ws['!cols'] = head.map(h => ({ wch: h === 'Variants' || h === 'Name' ? 32 : 14 }));
  const wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, ws, 'Data'); XLSX.writeFile(wb, name + '.xlsx');
}
A.ioExport = (kind, type) => { if (!can('canExportData')) return toast('No export permission', 'err'); ioDownload(kind + '-' + today(), ioHead(kind), ioRows(kind), type); };
A.ioTemplate = (kind, type) => ioDownload(kind + '-template', ioHead(kind), ioSample(kind), type);
const canImport = kind => kind === 'customers' ? can('canCollectDue') || can('canCreateBill') || can('canManageOrders') : can(kind === 'suppliers' ? 'canViewSuppliers' : 'canCreateEditStock');
A.ioOpen = kind => {
  const b = (l, fn) => `<button class="${BG}" onclick="${fn}">${l}</button>`;
  modal('Excel Import / Export — ' + IO_LABEL[kind], `<div class="space-y-4 text-sm">
  <div><div class="font-semibold mb-1">⬇ Export current data</div><div class="flex flex-wrap gap-2">${b('Excel (.xlsx)', `A.ioExport('${kind}','xlsx')`)}${b('CSV', `A.ioExport('${kind}','csv')`)}</div></div>
  <div><div class="font-semibold mb-1">📄 Sample template</div><div class="flex flex-wrap gap-2">${b('Excel template', `A.ioTemplate('${kind}','xlsx')`)}${b('CSV template', `A.ioTemplate('${kind}','csv')`)}</div>
  <p class="text-xs text-slate-500 mt-1">Delete the sample row before adding your data.${kind === 'items' ? ' Existing products are matched by Barcode (blank = new product). Variants: Type|Value|MRP|Price|Cost|Stock|Barcode, separate several with “;” e.g. Color|Red|799|639|400|5| ; Color|Blue|799|639|400|3|' : ' Existing records are matched by Phone, or by Name when there is no phone.'}</p></div>
  <div class="border-t pt-3"><div class="font-semibold mb-1">⬆ Import (.xlsx / .csv)</div>
  <label class="flex items-center gap-2 mb-2"><input type="checkbox" id="io_bal"> Also overwrite ${kind === 'items' ? 'stock quantities' : kind === 'customers' ? 'due amounts' : 'balances'} of existing records</label>
  <input type="file" accept=".xlsx,.xls,.csv" onchange="A.ioFile('${kind}',this)"><div id="ioPrev" class="mt-2"></div></div></div>`, true);
};
let IO = null;
A.ioFile = (kind, inp) => run(async () => {
  const f = inp.files[0]; if (!f) return;
  if (!window.XLSX) throw new Error('Excel library did not load — check internet');
  const wb = /\.csv$/i.test(f.name) ? XLSX.read((await f.text()).replace(/^﻿/, ''), { type: 'string', raw: true }) : XLSX.read(await f.arrayBuffer(), { type: 'array' });
  const rows = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { defval: '', raw: true });
  if (!rows.length) throw new Error('The file has no data rows');
  IO = ioPlan(kind, rows, chk('io_bal'));
  inp.value = '';
  $('#ioPrev').innerHTML = `<div class="bg-slate-50 border rounded-lg p-3"><b class="text-emerald-700">${IO.add} new</b> • <b class="text-indigo-700">${IO.upd} update</b> • <b class="text-red-600">${IO.errors.length} skipped</b>${IO.errors.length ? `<div class="text-xs text-red-600 max-h-32 overflow-auto mt-1">${IO.errors.map(esc).join('<br>')}</div>` : ''}<div class="mt-2"><button class="${BP}" ${IO.ops.length ? '' : 'disabled style="opacity:.5"'} onclick="A.ioCommit()">Import ${IO.ops.length} record(s)</button></div></div>`;
});
function ioPlan(kind, rows, overwrite) {
  const ops = [], errors = []; let add = 0, upd = 0;
  const norm = r => Object.fromEntries(Object.entries(r).map(([k, v]) => [String(k).trim().toLowerCase(), typeof v === 'string' ? v.trim() : v]));
  const used = usedCodes(''), seen = new Set();
  rows.forEach((raw, n) => {
    const r = norm(raw), get = k => r[k.toLowerCase()] ?? '', has = k => get(k) !== '', txt = k => String(get(k)).trim();
    const nval = k => { const v = Number(String(get(k)).replace(/[₹,%\s]/g, '')); if (!Number.isFinite(v)) throw new Error(k + ' must be a number'); return v; };
    try {
      const name = txt('Name'); if (!name && !(kind === 'items' && has('Barcode'))) throw new Error('Name is missing');
      if (kind !== 'items') {
        const phone = txt('Phone'), list = S[kind], ex = (phone && list.find(x => String(x.phone || '') === phone)) || list.find(x => String(x.name || '').toLowerCase() === name.toLowerCase() && (!phone || !x.phone));
        const key = phone || name.toLowerCase(); if (seen.has(key)) throw new Error('Duplicate row in file'); seen.add(key);
        const d = { name }; if (phone) d.phone = phone;
        if (kind === 'customers') { if (has('Address')) d.address = txt('Address'); if (has('Pin Code')) d.pin = txt('Pin Code'); }
        const bk = kind === 'customers' ? 'due' : 'balance', col = kind === 'customers' ? 'Due' : 'Balance';
        if (ex) { if (overwrite && has(col)) d[bk] = nval(col); ops.push({ id: ex.id, d }); upd++; }
        else { ops.push({ d: { phone: '', ...(kind === 'customers' ? { address: '', pin: '' } : {}), ...d, [bk]: has(col) ? nval(col) : 0, createdAt: Date.now() } }); add++; }
        return;
      }
      const code = txt('Barcode'), ex = code ? S.items.find(i => String(i.sku).toLowerCase() === code.toLowerCase()) : null;
      if (code && !ex && used.has(code.toLowerCase())) throw new Error('Barcode ' + code + ' is already used');
      if (code && seen.has(code)) throw new Error('Duplicate barcode in file'); if (code) seen.add(code);
      const d = {};
      if (name) d.name = name;
      [['Category', 'category'], ['Brand', 'brand'], ['Color', 'color'], ['Description', 'desc']].forEach(([h, k]) => { if (has(h)) d[k] = txt(h); });
      [['MRP', 'mrp'], ['GST %', 'gst'], ...(can('canViewCostPrice') ? [['Cost Price', 'cost'], ['Wholesale Price', 'wholesale']] : [])].forEach(([h, k]) => { if (has(h)) d[k] = nval(h); });
      if (has('Selling Price')) d.price = nval('Selling Price');
      else if (has('Discount %') && (has('MRP') || ex)) d.price = priceFrom(has('MRP') ? nval('MRP') : ex.mrp, nval('Discount %'));
      else if (!ex && has('MRP')) d.price = nval('MRP');
      if (has('Online Store')) d.showOnline = /^(yes|y|1|true)$/i.test(txt('Online Store'));
      let stock = null;
      if (!ex || overwrite) {
        stock = {}; SIZES.forEach(s => { if (has('Stock ' + s)) stock[s] = Math.max(0, Math.floor(nval('Stock ' + s))); });
      }
      let variants = null;
      if (has('Variants')) {
        const taken = new Set([...used, code.toLowerCase()]); if (ex) variantsOf(ex).forEach(v => taken.delete(String(v.barcode).toLowerCase()));
        const vstock = {};
        variants = txt('Variants').split(';').map(s => s.trim()).filter(Boolean).map(s => {
          const [t0, value, mrp, price, cost, qty, bc] = s.split('|').map(x => (x || '').trim()); if (!value) throw new Error('Variant needs Type|Value|…');
          const custom = /^custom:/i.test(t0), type = custom ? 'Custom' : (VTYPES.find(t => t.toLowerCase() === t0.toLowerCase()) || 'Size');
          const old = ex ? variantsOf(ex).find(v => (bc && v.barcode === bc) || (v.type === type && String(v.value).toLowerCase() === value.toLowerCase())) : null;
          let barcode = bc || old?.barcode || genBarcode(taken);
          if (barcode !== old?.barcode && taken.has(barcode.toLowerCase())) throw new Error('Variant barcode ' + barcode + ' is already used'); taken.add(barcode.toLowerCase());
          const v = { id: old?.id || 'v' + rndStr(5), type, cname: custom ? t0.slice(7).trim() : '', value, label: '', mrp: num(mrp), price: num(price), cost: can('canViewCostPrice') ? num(cost) : num(old?.cost), barcode };
          v.label = vBuildLabel(v); vstock[v.id] = old && !overwrite ? num(ex.sizeStock?.[old.id]) : Math.max(0, Math.floor(num(qty))); return v;
        });
        variants.forEach(v => used.add(v.barcode.toLowerCase()));
        stock = { ...(stock || {}), ...vstock };
      }
      if (ex) {
        if (variants) d.variants = variants;
        if (stock && Object.keys(stock).length) d.sizeStock = { ...(ex.sizeStock || {}), ...stock };
        d.updatedAt = Date.now(); ops.push({ id: ex.id, d }); upd++;
      } else {
        if (!(d.price > 0)) throw new Error('Selling Price or MRP is required');
        const sku = code || genBarcode(used); used.add(sku.toLowerCase());
        const sizeStock = {}; SIZES.forEach(s => sizeStock[s] = 0); Object.assign(sizeStock, stock || {});
        ops.push({ d: { category: '', brand: '', color: '', desc: '', gst: 5, showOnline: false, cost: 0, wholesale: 0, photo: '', photos: [], ...d, mrp: d.mrp || d.price, sku, variants: variants || [], sizeStock, createdAt: Date.now(), updatedAt: Date.now() } }); add++;
      }
    } catch (e) { errors.push('Row ' + (n + 2) + ': ' + e.message); }
  });
  return { kind, ops, errors, add, upd };
}
A.ioCommit = () => run(async () => {
  if (!IO || !IO.ops.length) return;
  const { kind, ops, add } = IO; if (!canImport(kind)) throw new Error('No permission');
  const max = num(S.store?.maxProducts);
  if (kind === 'items' && add && !S.isSuper && max > 0 && S.items.length + add > max) throw new Error(limitMsg('products'));
  IO = null;                                             // a double click cannot import twice
  const mirror = [];
  for (let i = 0; i < ops.length; i += 400) {
    const b = writeBatch(db);
    ops.slice(i, i + 400).forEach(o => {
      const ref = o.id ? sdoc(kind, o.id) : doc(scol(kind));
      if (o.id) b.update(ref, o.d); else b.set(ref, o.d);
      if (kind === 'items') { const it = { ...(S.items.find(x => x.id === o.id) || {}), ...o.d }; if (it.showOnline || o.id) mirror.push([ref.id, it]); if (o.d.category) addCategory(o.d.category); }
    });
    await b.commit();
  }
  for (const [id, it] of mirror) await syncMirror(id, it);
  closeModal(); toast(ops.length + ' record(s) imported'); renderPage();
});

/* =====================================================================
   RAK BOOK — UPDATE 3
   multi-business • camera scan • HSN / alt names • GST reports • bank details • online pay QR (customer + supplier)
   • complaint form • online-store returns
   ===================================================================== */
const GST_RATES = [0, 0.25, 3, 5, 12, 18, 28];
const UNITS = ['pcs', 'kg', 'g', 'ltr', 'ml', 'pack', 'box', 'dozen', 'pair', 'set', 'plate', 'portion', 'mtr'];
const BIZ = {
  garment: { name: 'Garment / Clothing', icon: '👕', inv: '👕 Inventory', item: 'Garment', unit: 'pcs', gst: 5, sizeLbl: 'Stock by size', free: 'Free Size', all: true, cats: ['Men', 'Women', 'Kids', 'Saree', 'T-Shirt', 'Shirt', 'Jeans', 'Kurti'] },
  grocery: { name: 'Grocery / Kirana (মুদিখানা)', icon: '🛒', inv: '🛒 Products', item: 'Product', unit: 'pcs', gst: 5, sizeLbl: 'Stock quantity', free: 'Std', cats: ['Rice & Atta', 'Dal & Pulses', 'Oil & Ghee', 'Spices', 'Snacks', 'Biscuits', 'Beverages', 'Dairy', 'Soap & Detergent', 'Personal Care'] },
  jewellery: { name: 'Imitation Jewellery', icon: '💍', inv: '💍 Jewellery', item: 'Jewellery item', unit: 'pcs', gst: 3, sizeLbl: 'Stock quantity', free: 'Std', cats: ['Necklace', 'Earrings', 'Bangles', 'Rings', 'Bridal Set', 'Anklet', 'Hair Accessories'] },
  cosmetics: { name: 'Cosmetics & Beauty', icon: '💄', inv: '💄 Products', item: 'Product', unit: 'pcs', gst: 18, sizeLbl: 'Stock quantity', free: 'Std', cats: ['Skin Care', 'Makeup', 'Hair Care', 'Perfume', 'Nail', 'Bath & Body'] },
  gift: { name: 'Gift Shop', icon: '🎁', inv: '🎁 Products', item: 'Gift item', unit: 'pcs', gst: 18, sizeLbl: 'Stock quantity', free: 'Std', cats: ['Toys', 'Showpieces', 'Greeting Cards', 'Hampers', 'Stationery', 'Home Decor'] },
  restaurant: { name: 'Restaurant / Café', icon: '🍽', inv: '🍽 Menu', item: 'Menu item', unit: 'plate', gst: 5, sizeLbl: 'Stock quantity (ignored if stock is not tracked)', free: 'Full', noStock: true, cats: ['Starters', 'Main Course', 'Breads', 'Rice & Biryani', 'Chinese', 'Beverages', 'Desserts'] },
  general: { name: 'General / Other retail', icon: '🏬', inv: '📦 Inventory', item: 'Product', unit: 'pcs', gst: 18, sizeLbl: 'Stock quantity', free: 'Std', cats: [] }
};
const bizKey = () => { const k = (S.settings && S.settings.bizType) || (typeof SH !== 'undefined' && SH.st && SH.st.bizType) || 'garment'; return BIZ[k] ? k : 'garment'; };
const bizOf = () => BIZ[bizKey()];
const bizSizes = () => bizOf().all ? SIZES : ['FREE'];
function applyBiz() {
  const n = NAV.find(x => x.id === 'inventory'); if (n && n.label !== bizOf().inv) { n.label = bizOf().inv; const nv = $('#side nav'); if (nv && S.user && !S.user.isDelivery) { nv.innerHTML = navHTML(navAllowed()); updateBadges(); } }
}
const gstSplit = s => {
  const t = r2(num(s.tax)); if (!t) return [];
  const a = String(S.settings.gstin || '').slice(0, 2), b = String(s.customerGstin || '').slice(0, 2), inter = /^\d\d$/.test(a) && /^\d\d$/.test(b) && a !== b;
  const paise = Math.round(t * 100), cgP = Math.floor(paise / 2);    // CGST = half rounded down to the paisa; SGST = total GST − CGST → 29.59 + 29.60 = 59.19 always matches
  return inter ? [['IGST', t]] : [['CGST', cgP / 100], ['SGST', (paise - cgP) / 100]];
};
const bankLines = () => { const s = S.settings || {}; if (!s.showBank) return []; return [s.bankHolder && 'A/C Name: ' + s.bankHolder, s.bankName && 'Bank: ' + s.bankName, s.bankAcc && 'A/C No: ' + s.bankAcc, s.bankIfsc && 'IFSC: ' + s.bankIfsc, s.upiId && 'UPI: ' + s.upiId].filter(Boolean); };
const bankBlock = (th, FS) => { const L = bankLines(); return L.length ? `<div style="margin-top:6px;font-size:${FS - 1}px;border-top:1px dashed #000;padding-top:4px"><b>Bank Details</b>${L.map(x => `<div>${esc(x)}</div>`).join('')}</div>` : ''; };
const bankText = () => { const s = S.settings || {}; return [s.bankHolder && 'A/C Name: ' + s.bankHolder, s.bankName && 'Bank: ' + s.bankName, s.bankAcc && 'A/C No: ' + s.bankAcc, s.bankIfsc && 'IFSC: ' + s.bankIfsc].filter(Boolean).join('\n'); };
const retOk = o => { const d = num(SH.st.returnDays) || 7; return !!SH.st.returnsOn && SH.retPlan !== false && o.status === 'Delivered' && Date.now() - num(o.deliveredAt || o.ts) <= d * 864e5; };

/* ---------- UPI link + QR ---------- */
/* ---- UPI: one safe intent builder for QR + "Pay via UPI App" (amount is added only when the shop switched "fixed amount" ON — fixed amounts are a common cause of "Payment declined") ---- */
const upiSafe = t => String(t || '').replace(/[^A-Za-z0-9 .\-_]/g, '').trim().slice(0, 40);
const upiIntent = ({ pa, pn, am, tn, fixed }) => { const q = ['pa=' + encodeURIComponent(pa), 'pn=' + encodeURIComponent(upiSafe(pn) || 'Store'), 'cu=INR']; if (fixed === true && num(am) > 0) q.push('am=' + num(am).toFixed(2)); if (tn) q.push('tn=' + encodeURIComponent(upiSafe(tn))); return 'upi://pay?' + q.join('&'); };
const upiLink = (pa, pn, am, tn, fixed) => upiIntent({ pa, pn, am, tn, fixed: fixed === undefined ? !!(S.settings && S.settings.upiFixedAmt) : fixed === true });
/* primary UPI + fallback list ("upi@bank | Name" per line) from the shop's settings */
const upiAccounts = st => {
  st = st || {}; const out = [], pri = String(st.upiId || '').trim(), nm = st.upiName || st.storeName || '';
  if (pri) out.push({ id: pri, name: nm, qr: st.upiQr || '' }); else if (st.upiQr) out.push({ id: '', name: nm, qr: st.upiQr });
  String(st.upiFallback || '').split(/[\n,;]+/).forEach(x => { const [id, n] = x.split('|').map(y => y.trim()); if (id && /@/.test(id) && !out.some(o => o.id === id)) out.push({ id, name: n || nm, qr: '' }); });
  return out;
};
/* Payment-gateway adapter: add Razorpay / Cashfree / PhonePe PG later with A.registerPaymentProvider({...}) and set `payProvider` in the shop settings — the checkout form does not change */
const PaymentProviders = {
  manualUpi: {
    id: 'manualUpi', label: 'UPI (QR / app)',
    enabled: st => upiAccounts(st).length > 0,
    intent: (st, acc, amount, note) => acc && acc.id ? upiIntent({ pa: acc.id, pn: acc.name, am: amount, tn: note, fixed: st.upiFixedAmt === true }) : '',
    initialStatus: () => 'PENDING_PAYMENT_CONFIRMATION',      // the shop (or the delivery boy) confirms it; a real gateway would confirm through its webhook instead
    onWebhook: null
  }
};
const payProvider = st => PaymentProviders[(st || {}).payProvider] || PaymentProviders.manualUpi;
A.registerPaymentProvider = pr => { if (pr && pr.id) PaymentProviders[pr.id] = pr; };
function qrImg(text, px = 250) {
  try { if (typeof qrcode === 'undefined') return ''; const q = qrcode(0, 'M'); q.addData(text); q.make(); return `<img alt="QR" style="width:${px}px;height:${px}px;max-width:100%;image-rendering:pixelated;margin:0 auto;display:block" src="${q.createDataURL(8, 16)}">`; } catch (e) { console.error(e); return ''; }
}

/* ---------- camera barcode scanner (mobile) ---------- */
const CAM = { on: false, stream: null, timer: 0, zx: null, last: '', lastTs: 0, ctx: '' };
function camBeep() { try { const a = new (window.AudioContext || window.webkitAudioContext)(), o = a.createOscillator(), g = a.createGain(); o.connect(g); g.connect(a.destination); o.frequency.value = 900; g.gain.value = .08; o.start(); setTimeout(() => { o.stop(); a.close(); }, 110); } catch (e) { } try { navigator.vibrate && navigator.vibrate(50); } catch (e) { } }
A.camStop = () => {
  CAM.on = false; clearInterval(CAM.timer); CAM.timer = 0;
  try { CAM.zx && CAM.zx.reset(); } catch (e) { } CAM.zx = null;
  try { CAM.stream && CAM.stream.getTracks().forEach(t => t.stop()); } catch (e) { } CAM.stream = null;
  const o = $('#camOv'); if (o) o.remove();
};
const findByCode = code => {
  const c = String(code || '').trim().toLowerCase(); if (!c) return null;
  for (const x of S.items) { if ((x.sku || '').toLowerCase() === c) return x; if (variantsOf(x).some(v => (v.barcode || '').toLowerCase() === c)) return x; }
  return null;
};
function camOnCode(raw) {
  const code = String(raw || '').trim(); if (!code || !CAM.on) return;
  const fill = String(CAM.ctx).startsWith('fill:');
  if (fill) { const el = document.getElementById(CAM.ctx.slice(5)); if (el) { el.value = code; el.dispatchEvent(new Event('input')); } camBeep(); A.camStop(); toast('Barcode filled: ' + code); return; }
  if ($('#modal')) return;                                              // a size / variant picker is open — wait
  if (code === CAM.last && Date.now() - CAM.lastTs < 2500) return;     // same label still in front of the camera
  CAM.last = code; CAM.lastTs = Date.now();
  const msg = $('#camMsg'), hit = findByCode(code);
  if (!hit) { if (msg) msg.textContent = '❌ ' + code + ' — not in inventory'; A.bcAssign(code, CAM.ctx === 'pur' ? 'pur' : 'pos'); return; }
  camBeep(); if (msg) msg.textContent = '✅ ' + hit.name;
  if (CAM.ctx === 'pur') { PE.q = code; const q = $('#peQ'); if (q) q.value = code; A.peScan(); }
  else A.posScan(code);
  if (document.activeElement && document.activeElement.blur) document.activeElement.blur();    // keep the phone keyboard closed
}
A.camScan = async ctx => {
  if (!featOn('scan')) return toast('Camera scan is not included in your plan', 'err');
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return toast('Camera is not available — open the app over https in Chrome / Safari', 'err');
  A.camStop(); CAM.ctx = ctx; CAM.last = ''; CAM.on = true;
  const ov = document.createElement('div'); ov.id = 'camOv'; ov.className = 'fixed left-0 right-0 top-0 ' + (String(ctx).startsWith('fill:') ? 'z-[70]' : 'z-[45]') + ' bg-black shadow-2xl';
  ov.innerHTML = `<div class="relative max-w-xl mx-auto"><video id="camV" playsinline muted autoplay class="w-full" style="height:34vh;object-fit:cover"></video><div class="absolute inset-0 pointer-events-none flex items-center justify-center"><div style="width:72%;height:44%;border:3px solid #22c55e;border-radius:12px;box-shadow:0 0 0 999px rgba(0,0,0,.35)"></div></div>
    <div class="absolute top-1 left-2 right-2 flex justify-between items-center text-white text-xs gap-2"><span id="camMsg" class="bg-black/60 rounded px-2 py-1 truncate">📷 Point at a barcode — it is added automatically</span><div class="flex gap-1 shrink-0"><button id="camT" class="bg-white/25 rounded px-2 py-1">🔦</button><button class="bg-red-600 rounded px-3 py-1 font-bold" onclick="A.camStop()">✕ Close</button></div></div></div>`;
  document.body.appendChild(ov);
  const v = $('#camV'), FM = ['ean_13', 'ean_8', 'code_128', 'code_39', 'code_93', 'upc_a', 'upc_e', 'itf', 'codabar', 'qr_code'];
  try {
    let det = null;
    if ('BarcodeDetector' in window) { try { const sup = await BarcodeDetector.getSupportedFormats(); det = new BarcodeDetector({ formats: FM.filter(f => sup.includes(f)) }); } catch (e) { det = null; } }
    if (det) {
      CAM.stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false });
      v.srcObject = CAM.stream; await v.play();
      CAM.timer = setInterval(async () => {
        if (!CAM.on) return; if (S.page !== 'pos' && S.page !== 'purchase' && !String(CAM.ctx).startsWith('fill:')) return A.camStop();
        if (v.readyState < 2 || ($('#modal') && !String(CAM.ctx).startsWith('fill:'))) return;
        try { const r = await det.detect(v); if (r && r.length) camOnCode(r[0].rawValue); } catch (e) { }
      }, 250);
    } else {                                                            // iPhone / older browsers: ZXing fallback
      if (!window.ZXing) await new Promise((ok, no) => { const sc = document.createElement('script'); sc.src = 'https://cdn.jsdelivr.net/npm/@zxing/library@0.21.3/umd/index.min.js'; sc.onload = ok; sc.onerror = () => no(new Error('Scanner library could not load (check internet)')); document.head.appendChild(sc); });
      CAM.zx = new ZXing.BrowserMultiFormatReader();
      await CAM.zx.decodeFromConstraints({ video: { facingMode: { ideal: 'environment' } }, audio: false }, v, r => { if (r) camOnCode(r.getText()); });
      CAM.stream = v.srcObject;
    }
    const tb = $('#camT'); if (tb) tb.onclick = async () => { try { const t = CAM.stream.getVideoTracks()[0]; CAM.torch = !CAM.torch; await t.applyConstraints({ advanced: [{ torch: CAM.torch }] }); } catch (e) { toast('Torch not supported on this phone', 'info'); } };
  } catch (e) {
    console.error(e); A.camStop();
    toast(/denied|permission|NotAllowed/i.test(String(e && (e.name + e.message))) ? 'Camera permission denied — allow camera for this site' : 'Camera error: ' + (e.message || e), 'err');
  }
};

/* ---------- Online payment QR (customer) ---------- */
A.onlinePay = () => {
  if (!featOn('onlinepay')) return toast('Online Pay QR is not included in your plan', 'err');
  if (!can('canCreateBill')) return toast('No permission to bill', 'err');
  const c = posCalc(), p = S.pos; if (!c.lines.length) return toast('Cart is empty', 'err');
  const st = S.settings, upi = String(st.upiId || '').trim();
  if (!upi) return toast('First enter your UPI ID in Store Settings', 'err');
  const other = p.payMode === 'Multi' ? num(p.pay.cash) + num(p.pay.card) : 0, amt = Math.max(0, r2(c.total - other));
  if (amt <= 0) return toast('Nothing left to collect online', 'info');
  const cust = S.customers.find(x => x.id === p.cust), ph = p.waPhone || cust?.phone || '';
  const link = upiLink(upi, st.upiName || st.storeName, amt, 'Bill ' + (p.memo || 'POS'));
  modal('📲 Online Payment', `<div class="text-center space-y-2">
    <div class="text-sm text-slate-500">Customer scans with any UPI app (PhonePe / GPay / Paytm)</div>
    <div class="text-4xl font-extrabold text-emerald-700">${money(amt)}</div>
    <div class="bg-white border-4 border-indigo-200 rounded-2xl p-3 inline-block">${qrImg(link, 250) || '<div class="p-6 text-red-600">QR library not loaded</div>'}</div>
    <div class="text-xs text-slate-500">Pay to: <b>${esc(upi)}</b> • ${esc(st.storeName)} • ${c.qty} item(s)</div>
    <div class="text-left"><label class="${LBL}">Customer WhatsApp number (for the invoice)</label><input id="op_ph" type="tel" class="${IN}" placeholder="10-digit mobile" value="${esc(ph)}"></div>
    <button class="${BGR} w-full py-3 text-base" onclick="A.opPaid(${amt})">✅ Payment received — Save bill &amp; make invoice</button>
    <button class="${BG} w-full" onclick="A.opWa(${amt})">💬 Send payment request on WhatsApp</button>
    <button class="${BG} w-full" onclick="A.closeModal()">Cancel</button></div>`);
};
A.opPaid = amt => {
  const ph = val('op_ph').trim(); if (ph) S.pos.waPhone = ph;
  S.pos.payMode = 'Multi'; S.pos.pay.upi = amt; closeModal(); A.posCheckout();                 // invoice preview + WhatsApp button open right after saving
};
A.opWa = amt => {
  const ph = val('op_ph').trim(); if (ph.replace(/\D/g, '').length < 10) return toast('Enter the customer WhatsApp number', 'err');
  S.pos.waPhone = ph; const st = S.settings, c = posCalc();
  const text = [`🧾 *${st.storeName}* — Payment Request`, 'Amount to pay: *' + money(amt) + '*', `Items: ${c.qty} pcs`, '', 'Pay by UPI: ' + st.upiId, bankText() || null, '', 'Pay link: ' + upiLink(st.upiId, st.storeName, amt, 'Bill'), '', 'Thank you 🙏'].filter(x => x !== null).join('\n');
  window.open(wa(ph, text), '_blank');
};

/* ---------- Supplier payment: QR + WhatsApp advice ---------- */
A.supEdit = id => {
  const s = S.suppliers.find(x => x.id === id); if (!s) return;
  modal('✏️ Supplier details', `<div class="space-y-3"><div><label class="${LBL}">Name</label><input id="se_n" class="${IN}" value="${esc(s.name)}"></div><div><label class="${LBL}">Phone / WhatsApp</label><input id="se_p" class="${IN}" value="${esc(s.phone)}"></div><div><label class="${LBL}">GSTIN</label><input id="se_g" maxlength="15" class="${IN}" value="${esc(s.gstin)}" style="text-transform:uppercase"></div><div><label class="${LBL}">UPI ID</label><input id="se_u" class="${IN}" value="${esc(s.upi)}"></div><div><label class="${LBL}">Bank details</label><input id="se_b" class="${IN}" value="${esc(s.bank)}"></div></div><div class="flex justify-end gap-2 mt-4"><button class="${BG}" onclick="A.closeModal()">Cancel</button><button class="${BP}" onclick="A.supEditSave('${id}')">Save</button></div>`);
};
A.supEditSave = id => run(async () => {
  const n = val('se_n').trim(); if (!n) throw new Error('Name required');
  await updateDoc(sdoc('suppliers', id), { name: n, phone: val('se_p').trim(), gstin: val('se_g').trim().toUpperCase(), upi: val('se_u').trim(), bank: val('se_b').trim() });
  const s = S.suppliers.find(x => x.id === id); if (s) Object.assign(s, { name: n, phone: val('se_p').trim(), gstin: val('se_g').trim().toUpperCase(), upi: val('se_u').trim(), bank: val('se_b').trim() });
  closeModal(); toast('Supplier updated');
});
A.supPayForm = (sid, amt) => {
  const s = S.suppliers.find(x => x.id === sid); if (!s) return;
  modal('Pay Supplier — ' + esc(s.name), `<div class="space-y-3"><div class="text-sm">We owe: <b class="text-red-600">${money(s.balance)}</b>${s.upi ? ` • UPI: <b>${esc(s.upi)}</b>` : ''}</div>
    <div><label class="${LBL}">Amount ₹</label><input id="sp_a" type="number" class="${IN}" value="${amt || ''}"></div>
    <div><label class="${LBL}">Mode</label><select id="sp_m" class="${IN}"><option>Cash</option><option>UPI</option><option>Card</option><option>Bank Transfer</option></select></div>
    <div class="grid grid-cols-2 gap-3"><div><label class="${LBL}">Payment date</label><input id="sp_d" type="date" class="${IN}" value="${today()}"></div><div><label class="${LBL}">Reference / UTR (optional)</label><input id="sp_r" class="${IN}"></div></div>
    <div class="flex flex-wrap gap-2"><button class="${BG}" onclick="A.supPayHist('${sid}')">🕘 Payment History</button><button class="${BGR}" onclick="A.supQR('${sid}')">📲 Online Pay (QR)</button><button class="${BG}" onclick="A.supWa('${sid}')">💬 WhatsApp advice</button><button class="${BG}" onclick="A.supEdit('${sid}')">✏️ UPI / GSTIN</button></div></div>
    <div class="flex justify-end gap-2 mt-4"><button class="${BG}" onclick="A.closeModal()">Cancel</button><button class="${BP}" onclick="A.supPaySave('${sid}')">Save</button></div>`);
};
const SPQ = {};
async function supPayCore(sid, a, mode, ref, date) {
  if (!can('canViewSuppliers')) throw new Error('No permission');
  a = r2(num(a)); if (a <= 0) throw new Error('Enter amount');
  const s = S.suppliers.find(x => x.id === sid), b = writeBatch(db);
  const dt = date || today(); b.set(doc(scol('supplier_payments')), { supplierId: sid, amount: a, mode, ref: ref || '', date: dt, ts: dt === today() ? Date.now() : new Date(dt + 'T12:00:00').getTime() }); b.update(sdoc('suppliers', sid), { balance: increment(-a) }); await b.commit();
  const left = r2(num(s?.balance) - a); closeModal();
  modal('✅ Payment recorded', `<div class="text-center space-y-3"><div class="text-3xl font-bold text-emerald-700">${money(a)}</div><div class="text-sm text-slate-600">${esc(s?.name || '')} • ${esc(mode)}${ref ? ' • Ref ' + esc(ref) : ''}<br>Balance now: ${money(left)}</div><button class="${BGR}" data-m="${esc(mode)}" data-r="${esc(ref || '')}" onclick="A.supAdvice('${sid}',${a},this.dataset.m,this.dataset.r,${left})">💬 Send payment advice on WhatsApp</button><div><button class="${BG}" onclick="A.closeModal()">Done</button></div></div>`);
}
A.supPaySave = sid => run(() => supPayCore(sid, val('sp_a'), val('sp_m'), val('sp_r').trim(), val('sp_d')));
A.supAdvice = (sid, a, mode, ref, left) => {
  const s = S.suppliers.find(x => x.id === sid), st = S.settings; if (!s || String(s.phone || '').replace(/\D/g, '').length < 10) return toast('Supplier has no WhatsApp number — add it in ✏️ Supplier details', 'err');
  const text = [`🧾 *${st.storeName}* — Payment Voucher`, 'To: ' + s.name, 'Date: ' + fdt(Date.now()), 'Amount paid: *' + money(a) + '*', 'Mode: ' + mode, ref ? 'Ref / UTR: ' + ref : null, 'Balance after payment: ' + money(left), '', 'Thank you 🙏'].filter(x => x !== null).join('\n');
  window.open(wa(s.phone, text), '_blank');
};
A.supWa = sid => { const s = S.suppliers.find(x => x.id === sid), a = num(val('sp_a')); if (a <= 0) return toast('Enter the amount first', 'err'); A.supAdvice(sid, a, val('sp_m'), val('sp_r').trim(), r2(num(s?.balance) - a)); };
A.supQR = sid => {
  if (!featOn('onlinepay')) return toast('Online Pay QR is not included in your plan', 'err');
  const s = S.suppliers.find(x => x.id === sid), a = r2(num(val('sp_a'))); if (a <= 0) return toast('Enter the amount first', 'err');
  if (!s.upi) { toast('Add this supplier’s UPI ID first', 'info'); return A.supEdit(sid); }
  Object.assign(SPQ, { sid, a, ref: val('sp_r').trim() });
  modal('📲 Pay ' + esc(s.name), `<div class="text-center space-y-2"><div class="text-4xl font-extrabold text-emerald-700">${money(a)}</div><div class="bg-white border-4 border-emerald-200 rounded-2xl p-3 inline-block">${qrImg(upiLink(s.upi, s.name, a, 'Payment ' + S.settings.storeName), 250)}</div><div class="text-xs text-slate-500">Scan with your UPI app • pays <b>${esc(s.upi)}</b></div><label class="${LBL} text-left">UTR / reference after paying (optional)</label><input id="sq_r" class="${IN}" value="${esc(SPQ.ref)}"><button class="${BGR} w-full py-3" onclick="A.supQRDone()">✅ Paid — Save payment</button><button class="${BG} w-full" onclick="A.supPayForm('${sid}',${a})">← Back</button></div>`);
};
A.supQRDone = () => run(() => supPayCore(SPQ.sid, SPQ.a, 'UPI', val('sq_r').trim()));

/* ---------- Complaint form ---------- */
A.complaintForm = () => {
  const st = S.settings || {};
  modal('😟 Complaint / Problem', `<div class="space-y-3"><div class="rounded-xl bg-gradient-to-r from-indigo-500 to-rose-500 text-white p-3 text-sm">আপনার সমস্যাটা লিখুন — আমরা WhatsApp-এ দেখে দ্রুত সমাধান করব। 💬</div>
    <div><label class="${LBL}">Shop name *</label><input id="cp_s" class="${IN}" value="${esc(st.storeName || '')}"></div>
    <div><label class="${LBL}">Registered phone number *</label><input id="cp_p" type="tel" class="${IN}" value="${esc(st.phone || '')}"></div>
    <div><label class="${LBL}">Problem type</label><select id="cp_k" class="${IN}"><option>Billing / POS</option><option>Inventory / Stock</option><option>Online store / Orders</option><option>GST / Reports</option><option>Printing / Barcode</option><option>Subscription / Payment</option><option>Other</option></select></div>
    <div><label class="${LBL}">Complaint / problem *</label><textarea id="cp_t" rows="4" class="${IN}" placeholder="What went wrong? (সমস্যাটা বিস্তারিত লিখুন)"></textarea></div></div>
    <div class="flex justify-end gap-2 mt-4"><button class="${BG}" onclick="A.closeModal()">Cancel</button><button class="${BGR}" onclick="A.complaintSend()">💬 Send on WhatsApp</button></div>`);
};
A.complaintSend = () => {
  const shop = val('cp_s').trim(), ph = val('cp_p').trim(), t = val('cp_t').trim();
  if (!shop || ph.replace(/\D/g, '').length < 10) return toast('Enter the shop name and the registered phone number', 'err');
  if (t.length < 5) return toast('Please write your complaint', 'err');
  const w = PAYMENT.supportWhatsapp; if (!w) return toast('Support WhatsApp number is not set', 'err');
  const msg = ['😟 *Complaint*', 'Shop: ' + shop, 'Registered phone: ' + ph, 'Store ID: ' + (SID || '-'), 'Type: ' + val('cp_k'), 'User: ' + (S.user?.name || '-'), '', 'Problem:', t].join('\n');
  window.open(wa(w, msg), '_blank'); closeModal();
};

/* ---------- online store: product details + return request ---------- */
A.shInfo = id => {
  const i = SH.items.find(x => x.id === id); if (!i) return; const ph = shPhotos(i);
  modal(esc(i.name), `<div class="space-y-3">${ph.length ? `<div class="flex gap-2 overflow-x-auto">${ph.map(p => `<img src="${esc(p)}" class="h-40 rounded-lg object-cover">`).join('')}</div>` : ''}<div class="text-sm text-slate-500">${esc(i.brand)} ${i.color ? '• ' + esc(i.color) : ''}</div><div class="whitespace-pre-line text-sm">${esc(i.desc || 'No description')}</div>${SH.st.returnsOn ? `<div class="text-xs bg-amber-50 border border-amber-200 rounded-lg p-2">↩ Returns accepted within ${num(SH.st.returnDays) || 7} days of delivery.${SH.st.returnPolicy ? '<br>' + esc(SH.st.returnPolicy) : ''}</div>` : ''}</div>`);
};
A.shRetForm = (no, ph) => {
  const d = num(SH.st.returnDays) || 7; let saved = {}; try { saved = JSON.parse(localStorage.getItem('shopCust') || '{}'); } catch (e) { }
  modal('↩ Return request', `<div class="space-y-3"><div class="text-xs bg-amber-50 border border-amber-200 rounded-lg p-2">Returns are accepted within ${d} days of delivery.${SH.st.returnPolicy ? '<br>' + esc(SH.st.returnPolicy) : ''}</div>
    <div><label class="${LBL}">Order number *</label><input id="rr_o" class="${IN}" value="${esc(no || '')}" placeholder="e.g. ON261217-AB12"></div>
    <div><label class="${LBL}">Your name</label><input id="rr_n" class="${IN}" value="${esc(saved.n)}"></div>
    <div><label class="${LBL}">Mobile number used for the order *</label><input id="rr_p" type="tel" class="${IN}" value="${esc(ph || saved.p)}"></div>
    <div><label class="${LBL}">Which product(s) do you want to return? *</label><textarea id="rr_i" rows="2" class="${IN}"></textarea></div>
    <div><label class="${LBL}">Reason</label><select id="rr_r" class="${IN}"><option>Size / fit problem</option><option>Damaged / defective</option><option>Wrong item received</option><option>Not as described</option><option>Changed my mind</option><option>Other</option></select></div>
    <div><label class="${LBL}">More details (optional)</label><input id="rr_t" class="${IN}"></div>
    <button class="${BGR} w-full py-3" onclick="A.shRetSend()">Submit return request</button></div>`);
};
A.shRetSend = () => run(async () => {
  const no = val('rr_o').trim(), p10 = val('rr_p').replace(/\D/g, '').slice(-10), items = val('rr_i').trim();
  if (!no) throw new Error('Enter your order number'); if (p10.length < 10) throw new Error('Enter the mobile number used for the order'); if (items.length < 3) throw new Error('Write which product(s) you want to return');
  const rec = { orderNo: no, phone: p10, buyerPhone: p10, name: val('rr_n').trim().slice(0, 80), items: items.slice(0, 500), reason: val('rr_r'), note: val('rr_t').trim().slice(0, 500), status: 'Requested', ts: Date.now(), date: today(), storeId: SID };
  await addDoc(scol('return_requests'), rec);
  const msg = `↩ Return request\nOrder: ${no}\nName: ${rec.name}\nMobile: ${p10}\nItems: ${items}\nReason: ${rec.reason}${rec.note ? '\n' + rec.note : ''}`;
  modal('✅ Request sent', `<div class="text-center space-y-3"><div class="text-5xl">↩</div><div>Your return request for <b>${esc(no)}</b> has been sent. The shop will contact you shortly.</div>${SH.st.whatsapp ? `<a class="${BGR} inline-block" target="_blank" href="https://wa.me/${esc(SH.st.whatsapp)}?text=${encodeURIComponent(msg)}">Also tell the shop on WhatsApp</a>` : ''}<div><button class="${BG}" onclick="A.closeModal()">Close</button></div></div>`);
});

/* ---------- owner: online return requests ---------- */
const RR_COL = { Requested: 'bg-amber-100 text-amber-700', Approved: 'bg-emerald-100 text-emerald-700', Rejected: 'bg-red-100 text-red-700', Refunded: 'bg-sky-100 text-sky-700' };
A.retToggle = () => run(async () => {
  if (!isOwner()) throw new Error('Only the owner can change this'); const on = !S.settings.returnsOn;
  await setDoc(sdoc('meta', 'settings'), { returnsOn: on }, { merge: true }); await setDoc(sdoc('store_public', 'settings'), { returnsOn: on, returnDays: num(S.settings.returnDays) || 7, returnPolicy: S.settings.returnPolicy || '' }, { merge: true });
  S.settings.returnsOn = on; renderPage(); toast('Online returns ' + (on ? 'ON' : 'OFF'));
});
A.retReqSet = (id, status) => run(async () => {
  if (!can('canManageOrders')) throw new Error('No permission'); const note = status === 'Rejected' || status === 'Approved' ? (prompt('Message / note for the customer (optional):') || '') : '';
  await updateDoc(sdoc('return_requests', id), { status, staffNote: note, updatedAt: Date.now(), updatedBy: S.user.name }); toast('Marked ' + status);
});
A.retReqWa = id => {
  const r = S.retReqs.find(x => x.id === id); if (!r) return;
  const t = `*${S.settings.storeName}*\nHello ${r.name || ''}, regarding your return request for order ${r.orderNo}: *${r.status}*${r.staffNote ? '\n' + r.staffNote : ''}${r.status === 'Approved' ? '\nPlease keep the product ready — we will arrange the pickup / tell you where to bring it.' : ''}`;
  window.open(wa(r.phone, t), '_blank');
};
A.retReqDel = id => { if (isOwner() && confirm('Delete this request?')) run(async () => { await deleteDoc(sdoc('return_requests', id)); toast('Deleted'); }); };
PAGES.retreq = () => {
  const l = [...S.retReqs].sort((a, b) => num(b.ts) - num(a.ts)), on = !!S.settings.returnsOn;
  const rows = l.map(r => { const o = S.orders.find(o => String(o.no).toLowerCase() === String(r.orderNo).toLowerCase() && String(o.buyerPhone || '').slice(-10) === String(r.phone).slice(-10));
    return `<tr><td class="whitespace-nowrap">${fdt(r.ts)}</td><td><b>${esc(r.orderNo)}</b>${o ? `<div class="text-xs text-emerald-600">✔ order found • ${money(o.total)} • ${esc(o.status)}</div>` : '<div class="text-xs text-red-500">order not matched — check</div>'}</td><td>${esc(r.name)}<div class="text-xs text-slate-500">${esc(r.phone)}</div></td><td class="text-sm">${esc(r.items)}<div class="text-xs text-slate-500">${esc(r.reason)}${r.note ? ' — ' + esc(r.note) : ''}</div></td><td><span class="chip ${RR_COL[r.status] || 'bg-slate-100'}">${esc(r.status)}</span>${r.staffNote ? `<div class="text-xs text-slate-500">${esc(r.staffNote)}</div>` : ''}</td>
    <td class="whitespace-nowrap">${can('canManageOrders') ? `${r.status === 'Requested' ? `<button class="${BGR} !py-1" onclick="A.retReqSet('${r.id}','Approved')">Approve</button> <button class="${BR} !py-1" onclick="A.retReqSet('${r.id}','Rejected')">Reject</button> ` : ''}${r.status === 'Approved' ? `<button class="${BG} !py-1" onclick="A.retReqSet('${r.id}','Refunded')">Mark refunded</button> <button class="${BP} !py-1" onclick="A.rpOpen('${r.id}')">🛵 ${r.pickupBoyId ? 'Re-send' : 'Send'} pickup to delivery boy</button> ` : ''}${r.pickupBoyId ? `<div class="text-xs text-sky-700">🛵 ${esc(r.pickupBoyName)} • ${esc(r.pickupStatus || '')}</div>` : ''}` : ''}<button class="${BG} !py-1" onclick="A.retReqWa('${r.id}')">💬</button>${isOwner() ? ` <button class="${BR} !py-1" onclick="A.retReqDel('${r.id}')">🗑</button>` : ''}</td></tr>`; }).join('') || '<tr><td colspan="6" class="text-center py-8 text-slate-400">No return requests yet</td></tr>';
  return { html: title('↩ Online Returns', isOwner() ? `<button class="${on ? BGR : BR}" onclick="A.retToggle()">${on ? '✅ Returns: ON' : '⛔ Returns: OFF'} — tap to switch</button>` : `<span class="chip ${on ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}">Returns ${on ? 'ON' : 'OFF'}</span>`) +
    card(`<p class="text-xs text-slate-500 mb-3">Customers send a request from the online store (↩ Return button). After you approve, take the product back, then use the Sales Return screen in POS to refund / restock. Return window: ${num(S.settings.returnDays) || 7} days (change in Store Settings).</p><div class="scroll-x"><table class="tbl"><thead><tr><th>Date</th><th>Order</th><th>Customer</th><th>Return</th><th>Status</th><th></th></tr></thead><tbody>${rows}</tbody></table></div>`) };
};

/* =====================================================================
   GST REPORTS
   ===================================================================== */
const GS = { tab: 'sum', from: today().slice(0, 8) + '01', to: today(), purIncl: true };
const GST_TABS = [['sum', 'GSTR-3B Summary'], ['reg', 'Sales Register'], ['b2b', 'B2B (GSTR-1)'], ['b2c', 'B2C Rate-wise'], ['hsn', 'HSN Summary'], ['cn', 'Credit Notes'], ['pur', 'Purchases / ITC']];
const gstInter = g => { const a = String(S.settings.gstin || '').slice(0, 2), b = String(g || '').slice(0, 2); return /^\d\d$/.test(a) && /^\d\d$/.test(b) && a !== b; };
const saleLineNet = l => l.net !== undefined ? num(l.net) : Math.max(0, num(l.price) * num(l.qty) - num(l.disc));
const splitTax = (tax, inter) => ({ igst: inter ? tax : 0, cgst: inter ? 0 : tax / 2, sgst: inter ? 0 : tax / 2 });
function gstSales() {
  return S.sales.filter(s => s.date >= GS.from && s.date <= GS.to).sort((a, b) => a.ts - b.ts).map(s => {
    const inter = gstInter(s.customerGstin), L = (s.lines || []).map(l => { const g = num(l.gst), tot = saleLineNet(l), tx = g > 0 ? tot * 100 / (100 + g) : tot; return { name: l.name, hsn: l.hsn || itemOf(l)?.hsn || '', unit: l.unit || itemOf(l)?.unit || 'pcs', rate: g, qty: num(l.qty), taxable: tx, tax: tot - tx, inter }; });
    return { s, inter, L, taxable: sum(L, x => x.taxable), tax: sum(L, x => x.tax), b2b: !!String(s.customerGstin || '').trim() };
  });
}
function gstReturns() {
  return S.returns.filter(r => r.date >= GS.from && r.date <= GS.to).sort((a, b) => a.ts - b.ts).map(r => {
    const sale = S.sales.find(x => x.id === r.saleId) || { lines: [] }, inter = gstInter(sale.customerGstin), L = [];
    (r.lines || []).forEach(rl => { const sl = (sale.lines || []).find(l => l.itemId === rl.itemId && l.size === rl.size); if (!sl) return; const g = num(sl.gst), tot = saleLineNet(sl) / Math.max(1, num(sl.qty)) * num(rl.qty), tx = g > 0 ? tot * 100 / (100 + g) : tot; L.push({ name: sl.name, hsn: sl.hsn || itemOf(sl)?.hsn || '', unit: sl.unit || 'pcs', rate: g, qty: num(rl.qty), taxable: tx, tax: tot - tx, inter }); });
    return { r, sale, inter, L, taxable: sum(L, x => x.taxable), tax: sum(L, x => x.tax) };
  });
}
function gstPurchases() {
  return S.purchases.filter(p => p.date >= GS.from && p.date <= GS.to).sort((a, b) => a.ts - b.ts).map(p => {
    const gstin = String(p.supplierGstin || S.suppliers.find(x => x.id === p.supplierId)?.gstin || '').trim(), inter = gstInter(gstin);
    const L = (p.lines || []).map(l => { const g = l.gst !== undefined ? num(l.gst) : num(itemOf(l)?.gst), amt = num(l.cost) * num(l.qty), taxable = GS.purIncl && g > 0 ? amt * 100 / (100 + g) : amt, tax = GS.purIncl ? amt - taxable : amt * g / 100; return { name: l.name, hsn: l.hsn || itemOf(l)?.hsn || '', rate: g, qty: num(l.qty), taxable, tax, inter }; });
    return { p, gstin, inter, L, taxable: sum(L, x => x.taxable), tax: sum(L, x => x.tax), elig: !!gstin };
  });
}
const agg = a => ({ taxable: sum(a, x => x.taxable), igst: sum(a, x => x.inter ? x.tax : 0), cgst: sum(a, x => x.inter ? 0 : x.tax / 2), sgst: sum(a, x => x.inter ? 0 : x.tax / 2) });
const R = v => Math.round(num(v) * 100) / 100;
const tot = (rows, i) => R(sum(rows, r => r[i]));
function gstData(tab) {
  const S1 = gstSales(), CN = gstReturns(), PU = gstPurchases(), fl = L => L.flatMap(r => r.L);
  if (tab === 'sum') {
    const o = agg(fl(S1).filter(x => x.rate > 0)), nil = agg(fl(S1).filter(x => x.rate === 0)), c = agg(fl(CN).filter(x => x.rate > 0)), cnil = agg(fl(CN).filter(x => x.rate === 0)), itc = agg(fl(PU.filter(x => x.elig)));
    const line = (n, a, sg = 1) => [n, R(sg * a.taxable), R(sg * a.igst), R(sg * a.cgst), R(sg * a.sgst), R(sg * (a.igst + a.cgst + a.sgst))];
    const net = { igst: o.igst - c.igst, cgst: o.cgst - c.cgst, sgst: o.sgst - c.sgst };
    return { head: ['Particular', 'Taxable value', 'IGST', 'CGST', 'SGST', 'Total tax'], rows: [line('3.1(a) Outward taxable supplies (GST rate above 0)', o), line('3.1(c) Nil-rated / 0% supplies', nil), line('Less: Credit notes — taxable', c, -1), line('Less: Credit notes — nil-rated', cnil, -1), ['Net outward tax liability', '', R(net.igst), R(net.cgst), R(net.sgst), R(net.igst + net.cgst + net.sgst)], line('4(A) Input tax credit — purchases from GSTIN suppliers', itc), ['Excluded: purchases from suppliers with no GSTIN', R(sum(PU.filter(x => !x.elig), x => x.taxable)), '', '', '', R(sum(PU.filter(x => !x.elig), x => x.tax))]], foot: ['NET GST PAYABLE (liability − ITC)', '', R(net.igst - itc.igst), R(net.cgst - itc.cgst), R(net.sgst - itc.sgst), R(net.igst + net.cgst + net.sgst - itc.igst - itc.cgst - itc.sgst)] };
  }
  if (tab === 'reg' || tab === 'b2b') {
    const l = tab === 'b2b' ? S1.filter(x => x.b2b) : S1;
    const rows = l.map(x => { const a = agg(x.L); return [x.s.date, x.s.no, x.s.customerName, x.s.customerGstin || '', x.b2b ? 'B2B' : 'B2C', x.inter ? 'Inter-state' : 'Intra-state', R(a.taxable), R(a.igst), R(a.cgst), R(a.sgst), R(x.tax), R(x.s.total)]; });
    return { head: ['Date', 'Invoice', 'Customer', 'GSTIN', 'Type', 'Supply', 'Taxable', 'IGST', 'CGST', 'SGST', 'Total tax', 'Invoice value'], rows, foot: ['', '', '', '', '', 'TOTAL', ...[6, 7, 8, 9, 10, 11].map(i => tot(rows, i))] };
  }
  if (tab === 'b2c') {
    const m = {}; fl(S1.filter(x => !x.b2b)).forEach(x => { (m[x.rate] = m[x.rate] || []).push(x); });
    const rows = Object.keys(m).sort((a, b) => a - b).map(k => { const a = agg(m[k]); return [num(k), R(a.taxable), R(a.igst), R(a.cgst), R(a.sgst), R(a.igst + a.cgst + a.sgst)]; });
    return { head: ['GST rate %', 'Taxable value', 'IGST', 'CGST', 'SGST', 'Total tax'], rows, foot: ['TOTAL', ...[1, 2, 3, 4, 5].map(i => tot(rows, i))] };
  }
  if (tab === 'hsn') {
    const m = {}, add = (x, sg) => { const k = (x.hsn || '(no HSN)') + '|' + x.rate + '|' + x.unit; const e = m[k] = m[k] || { hsn: x.hsn || '(no HSN)', name: x.name, unit: x.unit, rate: x.rate, qty: 0, taxable: 0, igst: 0, cgst: 0, sgst: 0 }; const sp = splitTax(x.tax, x.inter); e.qty += sg * x.qty; e.taxable += sg * x.taxable; e.igst += sg * sp.igst; e.cgst += sg * sp.cgst; e.sgst += sg * sp.sgst; };
    fl(S1).forEach(x => add(x, 1)); fl(CN).forEach(x => add(x, -1));
    const rows = Object.values(m).sort((a, b) => String(a.hsn).localeCompare(b.hsn)).map(e => [e.hsn, e.name, e.unit, R(e.qty), e.rate, R(e.taxable), R(e.igst), R(e.cgst), R(e.sgst), R(e.igst + e.cgst + e.sgst)]);
    return { head: ['HSN / SAC', 'Description', 'UQC', 'Qty', 'Rate %', 'Taxable value', 'IGST', 'CGST', 'SGST', 'Total tax'], rows, foot: ['TOTAL', '', '', '', '', ...[5, 6, 7, 8, 9].map(i => tot(rows, i))] };
  }
  if (tab === 'cn') {
    const rows = CN.map(x => { const a = agg(x.L); return [x.r.date, 'CN for ' + x.r.saleNo, x.r.customerName, x.sale.customerGstin || '', R(a.taxable), R(a.igst), R(a.cgst), R(a.sgst), R(x.tax), R(x.r.refund)]; });
    return { head: ['Date', 'Credit note', 'Customer', 'GSTIN', 'Taxable', 'IGST', 'CGST', 'SGST', 'Total tax', 'Refund value'], rows, foot: ['', '', '', 'TOTAL', ...[4, 5, 6, 7, 8, 9].map(i => tot(rows, i))] };
  }
  const rows = PU.map(x => { const a = agg(x.L); return [x.p.date, x.p.supplierName, x.gstin, x.p.billNo || '', R(a.taxable), R(a.igst), R(a.cgst), R(a.sgst), R(x.tax), R(x.taxable + x.tax), x.elig ? 'Yes' : 'No GSTIN']; });
  return { head: ['Date', 'Supplier', 'Supplier GSTIN', 'Bill no', 'Taxable', 'IGST', 'CGST', 'SGST', 'Total tax', 'Bill value', 'ITC eligible'], rows, foot: ['', '', '', 'TOTAL', ...[4, 5, 6, 7, 8, 9].map(i => tot(rows, i)), ''] };
}
const gstMonths = () => { const o = []; const d = new Date(); d.setDate(1); for (let i = 0; i < 18; i++) { o.push(d.getFullYear() + '-' + pad(d.getMonth() + 1)); d.setMonth(d.getMonth() - 1); } return o; };
PAGES.gst = () => {
  const d = gstData(GS.tab), f = v => typeof v === 'number' ? v.toLocaleString('en-IN', { maximumFractionDigits: 2 }) : esc(v);
  const gstn = S.settings.gstin;
  const html = title('🧮 GST Reports', `${can('canExportData') ? `<button class="${BG}" onclick="A.gstCsv()">⬇ This report (Excel)</button><button class="${BGR}" onclick="A.gstAll()">⬇ All GST reports (one Excel)</button>` : ''}<button class="${BG}" onclick="A.gstPrint()">🖨 Print / PDF</button>`) +
    card(`${gstn ? '' : `<div class="mb-3 rounded-lg bg-amber-50 border border-amber-300 text-amber-800 text-sm p-2">⚠ Your GSTIN is empty — add it in ⚙️ Store Settings (needed for CGST/SGST vs IGST and for returns).</div>`}
    <div class="flex flex-wrap gap-1 mb-3">${GST_TABS.map(t => `<button class="sz ${GS.tab === t[0] ? 'sel' : ''} !py-1.5" onclick="A.gstSet('tab','${t[0]}')">${t[1]}</button>`).join('')}</div>
    <div class="flex flex-wrap gap-2 mb-3 items-end"><div><label class="${LBL}">Month</label><select class="${IN}" onchange="A.gstMonth(this.value)"><option value="">— pick —</option>${gstMonths().map(m => `<option>${m}</option>`).join('')}</select></div><div><label class="${LBL}">From</label><input type="date" class="${IN}" value="${GS.from}" onchange="A.gstSet('from',this.value)"></div><div><label class="${LBL}">To</label><input type="date" class="${IN}" value="${GS.to}" onchange="A.gstSet('to',this.value)"></div>${GS.tab === 'pur' || GS.tab === 'sum' ? `<label class="flex items-center gap-2 text-sm pb-2"><input type="checkbox" ${GS.purIncl ? 'checked' : ''} onchange="A.gstSet('purIncl',this.checked)"> Purchase rate already includes GST</label>` : ''}</div>
    <div class="scroll-x"><table class="tbl"><thead><tr>${d.head.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${d.rows.map(x => `<tr>${x.map(c => `<td>${f(c)}</td>`).join('')}</tr>`).join('') || `<tr><td colspan="${d.head.length}" class="text-center py-6 text-slate-400">No data in this period</td></tr>`}</tbody><tfoot><tr class="font-bold bg-slate-50">${d.foot.map(c => `<td class="px-2.5 py-2">${f(c)}</td>`).join('')}</tr></tfoot></table></div>
    <p class="text-xs text-slate-500 mt-3">Calculated from your bills: GST is taken out of the GST-inclusive selling price (taxable = amount × 100 ÷ (100 + rate)). Delivery / extra charges are not included. Intra-state = CGST + SGST; IGST is used when the customer / supplier GSTIN state code differs from yours. Use this as a working sheet and confirm the figures with your CA before filing.</p>`);
  return { html };
};
A.gstSet = (k, v) => { GS[k] = v; renderPage(); };
A.gstMonth = m => { if (!m) return; const [y, mo] = m.split('-').map(Number); GS.from = m + '-01'; GS.to = dkey(new Date(y, mo, 0)); renderPage(); };
A.gstCsv = () => { if (!can('canExportData')) return toast('No export permission', 'err'); const d = gstData(GS.tab); csvDownload('GST-' + GS.tab + '-' + GS.from + '_to_' + GS.to, d.head, [...d.rows, d.foot]); };
A.gstAll = () => {
  if (!can('canExportData')) return toast('No export permission', 'err'); if (!window.XLSX) return toast('Excel library not loaded', 'err');
  const wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([['Store', S.settings.storeName], ['GSTIN', S.settings.gstin || ''], ['Period', GS.from + ' to ' + GS.to], ['Purchase rate includes GST', GS.purIncl ? 'Yes' : 'No']]), 'Info');
  GST_TABS.forEach(([k, n]) => { const d = gstData(k); XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([d.head, ...d.rows, d.foot]), n.replace(/[\\/?*\[\]:]/g, '').slice(0, 31)); });
  XLSX.writeFile(wb, 'GST-reports-' + GS.from + '_to_' + GS.to + '.xlsx');
};
A.gstPrint = () => { const d = gstData(GS.tab), n = GST_TABS.find(t => t[0] === GS.tab)[1]; printHTML(`<div class="inv inv-a4"><h2>${esc(S.settings.storeName)} — ${esc(n)}</h2><div>GSTIN: ${esc(S.settings.gstin || '-')} • ${GS.from} to ${GS.to}</div><table><thead><tr>${d.head.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${d.rows.map(x => `<tr>${x.map(c => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}<tr>${d.foot.map(c => `<th>${esc(c)}</th>`).join('')}</tr></tbody></table></div>`, 'a4'); };


A.camFill = fid => A.camScan('fill:' + fid);

/* ---------- keyboard: ↑ ↓ move over the search results, Enter picks the highlighted one ---------- */
let KB = { i: -1, j: 0 };
const kbRows = g => g ? [...g.children].filter(r => r.querySelector && r.querySelector('button:not([disabled])')) : [];
const kbSizes = r => r ? [...r.querySelectorAll('button:not([disabled])')] : [];
function kbMark(g) {
  const rows = kbRows(g);
  rows.forEach((r, n) => { r.classList.toggle('kb-row', n === KB.i); kbSizes(r).forEach((b, k) => b.classList.toggle('kb-hl', n === KB.i && k === KB.j)); });
  const r = rows[KB.i]; if (r && r.scrollIntoView) r.scrollIntoView({ block: 'nearest' });
}
document.addEventListener('keydown', e => {
  const t = e.target; if (!t || (t.id !== 'posQ' && t.id !== 'peQ')) return;
  const g = document.getElementById(t.id === 'posQ' ? 'posGrid' : 'peGrid'); if (!g || g.classList.contains('hidden')) return;
  const rows = kbRows(g); if (!rows.length) return;
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); KB.i = e.key === 'ArrowDown' ? Math.min(rows.length - 1, KB.i + 1) : Math.max(0, KB.i - 1); KB.j = 0; kbMark(g); }
  else if ((e.key === 'ArrowRight' || e.key === 'ArrowLeft') && KB.i >= 0) { const n = kbSizes(rows[KB.i]).length; if (n > 1) { e.preventDefault(); KB.j = e.key === 'ArrowRight' ? Math.min(n - 1, KB.j + 1) : Math.max(0, KB.j - 1); kbMark(g); } }
  else if (e.key === 'Enter' && KB.i >= 0 && rows[KB.i]) { e.preventDefault(); e.stopImmediatePropagation(); const b = kbSizes(rows[KB.i])[KB.j] || kbSizes(rows[KB.i])[0]; KB.i = -1; KB.j = 0; if (b) b.click(); }
  else if (e.key === 'Escape') { KB.i = -1; KB.j = 0; kbMark(g); g.classList.add('hidden'); }
}, true);
document.addEventListener('input', e => { if (e.target && (e.target.id === 'posQ' || e.target.id === 'peQ')) { KB.i = -1; KB.j = 0; } });
{ const st = document.createElement('style'); st.textContent = '.kb-row{background:#eef2ff!important;box-shadow:inset 5px 0 0 #4f46e5;outline:2px solid #6366f1;outline-offset:-2px;border-radius:12px}.kb-hl{outline:3px solid #4f46e5!important;outline-offset:1px;background:#c7d2fe!important}'; document.head.appendChild(st); }

/* ---------- invoice printing through a hidden frame (works on phones and when the page is busy) ---------- */
function printViaFrame(html, fmt) {
  document.querySelectorAll('iframe[data-rakpf]').forEach(x => x.remove()); const f = document.createElement('iframe'), pw = { '58': '58mm', '80': '80mm' }[normPaper(fmt)] || '210mm'; f.setAttribute('data-rakpf', '1'); f.style.cssText = `position:fixed;right:0;bottom:0;width:${pw};height:1px;border:0;opacity:0;pointer-events:none`; document.body.appendChild(f);
  const d = f.contentWindow.document, css = [...document.querySelectorAll('style')].map(x => x.textContent).join('\n');
  d.open(); d.write(`<!DOCTYPE html><html><head><meta charset="utf-8"><style>${css}</style><style>${pageRule(fmt)}#printArea{display:block!important}html,body{background:#fff!important}</style></head><body><div id="printArea">${html}</div></body></html>`); d.close();
  waitPrintReady(d, f.contentWindow).then(() => { const rm = () => { try { f.remove(); } catch (e) { } }; try { f.contentWindow.addEventListener('afterprint', () => setTimeout(rm, 800)); f.contentWindow.focus(); f.contentWindow.print(); } catch (e) { console.error(e); rm(); printHTML(html, fmt); } setTimeout(rm, 120000); });
}
A.printSale = (id, fmt) => {
  const s = getSale(id); if (!s) return toast('Bill not found yet, try again', 'err'); const f = fmt || paperSize();
  try { printViaFrame(invoiceHTML(s, f), f); } catch (e) { console.error(e); toast('Print error: ' + e.message, 'err'); }
};


/* ---------- put the product's OWN barcode (from the packet / label) on a product ---------- */
const looksBarcode = t => /^[A-Za-z0-9._\-\/]{4,40}$/.test(String(t || '').trim()) && /\d/.test(t);
let BCA = { code: '', ctx: 'pos', q: '' };
A.bcAssign = (code, ctx) => { BCA = { code: String(code).trim(), ctx: ctx || 'pos', q: '' }; bcaShow(); };
function bcaShow() {
  const q = BCA.q.toLowerCase().trim(), l = (q ? S.items.filter(i => itemHay(i).includes(q)) : S.items.slice().sort((a, b) => num(b.updatedAt) - num(a.updatedAt))).slice(0, 15);
  modal('🏷 Barcode not in inventory', `<div class="space-y-3"><div class="rounded-xl bg-amber-50 border border-amber-300 p-3 text-sm">Scanned barcode: <b class="text-lg">${esc(BCA.code)}</b><br>Choose the product it belongs to and it will replace that product's old barcode — or add it as a new product.</div>
    <input id="bca_q" class="${IN}" placeholder="Search product name…" value="${esc(BCA.q)}" autocomplete="off" oninput="A.bcaQ(this.value)">
    <div id="bca_l" class="space-y-1 max-h-[46vh] overflow-y-auto">${bcaRows(l)}</div>
    ${can('canCreateEditStock') ? `<button class="${BP} w-full" onclick="A.bcaNew()">+ Add as a new product</button>` : ''}</div>`);
  const e = $('#bca_q'); if (e && BCA.q) { e.focus(); e.setSelectionRange(e.value.length, e.value.length); }
}
const bcaRows = l => l.map(i => `<div class="border rounded-lg p-2 bg-white"><div class="font-semibold text-sm truncate">${esc(i.name)} <span class="text-xs text-slate-400">${esc(i.color)}</span></div><div class="text-xs text-slate-500 mb-1">Current barcode: ${esc(i.sku)}</div><div class="flex flex-wrap gap-1"><button class="${BG} !py-1 text-xs" onclick="A.bcaSet('${i.id}','')">Use for this product</button>${variantsOf(i).map(v => `<button class="${BG} !py-1 text-xs" onclick="A.bcaSet('${i.id}','${v.id}')">for ${esc(v.label)}</button>`).join('')}</div></div>`).join('') || '<div class="text-center text-slate-400 py-6">No product found</div>';
A.bcaQ = v => { BCA.q = v; const l = (v.trim() ? S.items.filter(i => itemHay(i).includes(v.toLowerCase().trim())) : S.items).slice(0, 15), e = $('#bca_l'); if (e) e.innerHTML = bcaRows(l); };
A.bcaSet = (id, vid) => run(async () => {
  if (!can('canCreateEditStock')) throw new Error('No permission to change product barcodes');
  const it = S.items.find(x => x.id === id); if (!it) return;
  const used = usedCodes(id, vid ? [it.sku] : []), code = checkBarcode(BCA.code, '', used);
  if (vid) { const vs = variantsOf(it).map(v => v.id === vid ? { ...v, barcode: code } : v); await updateDoc(sdoc('items', id), { variants: vs, updatedAt: Date.now() }); it.variants = vs; await syncMirror(id, it); }
  else { await updateDoc(sdoc('items', id), { sku: code, updatedAt: Date.now() }); it.sku = code; await syncMirror(id, it); }
  closeModal(); toast('Barcode saved for ' + it.name);
  if (BCA.ctx === 'pur') { PE.q = code; A.peScan(); } else A.posScan(code);
});
A.bcaNew = () => { closeModal(); A.quickAdd(BCA.ctx === 'pur' ? 'pur' : 'pos'); setTimeout(() => { const e = $('#q_sku'); if (e) e.value = BCA.code; }, 80); };

/* =====================================================================
   UPDATE 6 — column engine • last-scanned position • purchase price in search • compact shell • grouped sidebar
   • mobile layout • close app • online store: zoom / share / my orders
   ===================================================================== */
const isMob = () => window.innerWidth < 768;
const POS_DEF = { item: true, qty: true, sno: true, img: true, mrp: true, pur: false, free: false, sell: true, disc: true, net: false, netpre: false, bar: false, total: true, profit: false };
const PE_DEF = { sno: true, img: true, item: true, bar: true, cat: false, var: true, qty: true, free: true, mrp: true, cost: true, disc: true, gst: true, sale: true, netpre: false, netpost: true, total: true, profit: true };
const INV_DEF = { sel: true, sno: true, img: true, item: true, bar: true, cat: true, var: true, qty: true, min: true, mrp: true, pur: true, sell: true, stockval: true, saleval: true, gst: true, online: false, status: true, act: true };
const IVIEW = { ...INV_DEF, order: [], fixed: 0 };
const PVIEW = { ...PE_DEF, order: [], fixed: 0, ...LS.get('peView', {}) };
/* column layouts are saved per store:  rak_purchase_cols_<storeId>  /  rak_inventory_cols_<storeId>  (POS keeps its own 'posView') */
const colKey = k => k === 'pur' ? 'rak_purchase_cols_' + (SID || 'x') : k === 'inv' ? 'rak_inventory_cols_' + (SID || 'x') : 'posView';
const colsEnsure = () => { if (colsEnsure.sid === SID) return; colsEnsure.sid = SID; Object.assign(PVIEW, PE_DEF, { order: [], fixed: 0 }, LS.get(colKey('pur'), {})); Object.assign(IVIEW, INV_DEF, { order: [], fixed: 0 }, LS.get(colKey('inv'), {})); };
const HL = { pos: '', pur: '' };
const barOf = (it, key) => vOf(it, key)?.barcode || it?.sku || '';
const colsOrder = (V, defs) => { const keys = defs.map(d => d.k), o = (V.order || []).filter(k => keys.includes(k)); keys.forEach(k => { if (!o.includes(k)) o.push(k); }); return o; };
const colOn = (V, d) => d.always || (d.on ? d.on() : !!V[d.k]);
const colsVisible = (V, defs) => colsOrder(V, defs).map(k => defs.find(d => d.k === k)).filter(d => d && (d.ok ? d.ok() : true) && colOn(V, d));

/* ---- POS columns ---- */
const posDefs = () => [
  { k: 'sno', label: 'S.No.', td: (l, i) => `<td class="text-slate-500">${i + 1}</td>` },
  { k: 'img', label: 'Image', td: l => `<td>${thumbImg(l.it.photo, 'w-9 h-9')}</td>` },
  { k: 'item', label: 'Item / Description', td: l => { const gst = num(l.it.gst), stk = num(l.it.sizeStock?.[l.size]); return `<td class="min-w-[150px]"><div class="font-semibold">${esc(l.name || l.it.name)}</div><div class="flex flex-wrap gap-1 mt-0.5 text-[10px]"><span class="chip bg-slate-100">${esc(lineLbl(l, l.it.id ? l.it : null))}</span><span class="chip bg-sky-50 text-sky-700">Stock: ${l.it.noStock ? '∞' : stk}</span>${gst ? `<span class="chip bg-amber-50 text-amber-700">GST ${gst}%</span>` : ''}</div></td>`; } },
  { k: 'bar', label: 'Barcode', td: l => `<td class="text-slate-500 whitespace-nowrap">${esc(barOf(l.it, l.size))}</td>` },
  { k: 'qty', label: 'Qty', td: (l, i) => `<td class="whitespace-nowrap"><button class="${BG} !px-2 !py-0" onclick="A.posQty(${i},-1)">−</button> <input type="number" min="1" value="${l.qty}" onchange="A.posQtySet(${i},this.value)" class="border rounded w-12 text-center py-0.5"> <button class="${BG} !px-2 !py-0" onclick="A.posQty(${i},1)">+</button><div class="text-[10px] text-slate-400 text-center">${esc((l.it.unit || 'pcs').toUpperCase())}</div></td>` },
  { k: 'free', label: 'Free Qty', td: (l, i) => `<td><input type="number" min="0" value="${num(l.free)}" onchange="A.posFree(${i},this.value)" class="border rounded w-12 text-center py-0.5"></td>` },
  { k: 'mrp', label: 'MRP', td: l => `<td class="text-slate-500 whitespace-nowrap">${money(l.mrp)}</td>` },
  { k: 'pur', label: 'Purchase Rate', ok: () => can('canViewCostPrice'), td: l => `<td class="text-slate-500 whitespace-nowrap">${money(costOf(l.it, l.size))}</td>` },
  { k: 'sell', label: 'Rate', td: (l, i) => `<td><input type="number" min="0" value="${num(l.price)}" oninput="A.posLine(${i},'price',this.value)" class="border rounded w-20 px-1 py-0.5"></td>` },
  { k: 'disc', label: 'Discount', td: (l, i) => { const dt = String(l.dtxt ?? ''), isP = dt.includes('%'), dv = dt ? pf(dt) : ''; return `<td class="whitespace-nowrap"><input id="dv_${i}" type="number" min="0" step="any" value="${dv}" oninput="A.posDisc(${i})" class="border rounded w-14 px-1 py-0.5"> <select id="du_${i}" onchange="A.posDisc(${i})" class="border rounded px-1 py-0.5"><option value="₹" ${isP ? '' : 'selected'}>₹</option><option value="%" ${isP ? 'selected' : ''}>%</option></select></td>`; } },
  { k: 'netpre', label: 'Net Rate (Pre-Tax)', td: (l, i) => `<td class="whitespace-nowrap" id="lnp_${i}">${money(l.qty ? l.net / l.qty * 100 / (100 + num(l.it.gst)) : 0)}</td>` },
  { k: 'net', label: 'Net Rate (Post-Tax)', td: (l, i) => `<td class="whitespace-nowrap" id="ln_${i}">${money(l.qty ? l.net / l.qty : 0)}</td>` },
  { k: 'total', label: 'Total (₹)', thc: 'text-right', td: (l, i) => `<td class="text-right whitespace-nowrap"><b id="la_${i}">${money(l.net)}</b><div id="ls_${i}" class="text-[10px] text-emerald-600">${savedTxt(l)}</div></td>` },
  { k: 'profit', label: '✂️ Profit', thc: 'text-right', ok: () => can('canViewProfit'), on: () => VIEW.profit || S.pos.showProfit, td: (l, i) => `<td class="text-right whitespace-nowrap" id="lp_${i}">${profitCell(l)}</td>` },
  { k: 'act', label: 'Actions', always: true, td: (l, i) => `<td class="whitespace-nowrap"><button title="Edit item" onclick="A.posEdit(${i})">✏️</button> <button class="text-red-500" title="Remove" onclick="A.posRm(${i})">🗑</button></td>` }
];
function posDeskHTML(c) {
  const cols = colsVisible(VIEW, posDefs());
  const head = `<tr>${cols.map(d => `<th data-c="${d.k}" class="${d.thc || ''}">${d.k === 'act' ? '' : d.label}</th>`).join('')}</tr>`;
  const rows = c.lines.length ? c.lines.map((l, i) => `<tr class="${HL.pos === l.itemId + '|' + l.size ? 'row-hl' : ''}">${cols.map(d => d.td(l, i).replace('<td', '<td data-c="' + d.k + '"')).join('')}</tr>`).join('')
    : `<tr><td colspan="${cols.length}" class="text-center text-slate-400 py-12"><div class="text-4xl mb-1">🔍</div>Scan a barcode or search an item above to add a new row</td></tr>`;
  return `<div class="flex-1 min-h-0 overflow-auto rounded-lg border border-slate-200"><table class="tbl text-xs"><thead>${head}</thead><tbody>${rows}</tbody></table></div>`;
}
/* ---- phone layout: the cart as cards ---- */
function posCardsHTML(c) {
  if (!c.lines.length) return `<div class="flex-1 text-center text-slate-400 py-10"><div class="text-4xl mb-1">📷</div>Scan a barcode or search an item to add it</div>`;
  return `<div class="flex-1 min-h-0 overflow-auto space-y-2">${c.lines.map((l, i) => `<div class="rounded-xl border bg-white p-2 ${HL.pos === l.itemId + '|' + l.size ? 'row-hl' : ''}"><div class="flex gap-2">${thumbImg(l.it.photo, 'w-12 h-12')}<div class="min-w-0 flex-1"><div class="font-semibold text-sm leading-tight">${esc(l.name || l.it.name)}</div><div class="text-[11px] text-slate-500">${esc(lineLbl(l, l.it.id ? l.it : null))} • Stock ${l.it.noStock ? '∞' : num(l.it.sizeStock?.[l.size])}</div></div><div class="text-right"><b id="la_${i}" class="text-base">${money(l.net)}</b><div id="ls_${i}" class="text-[10px] text-emerald-600">${savedTxt(l)}</div></div></div>
    <div class="flex items-center gap-2 mt-2"><button class="${BG} !px-3" onclick="A.posQty(${i},-1)">−</button><input type="number" min="1" value="${l.qty}" onchange="A.posQtySet(${i},this.value)" class="border rounded w-14 text-center py-1"><button class="${BG} !px-3" onclick="A.posQty(${i},1)">+</button><span class="text-xs text-slate-500 ml-1">₹</span><input type="number" min="0" value="${num(l.price)}" oninput="A.posLine(${i},'price',this.value)" class="border rounded w-20 px-1 py-1"><span class="text-xs text-slate-500">Disc</span><input id="dv_${i}" type="number" min="0" step="any" value="${String(l.dtxt ?? '') ? pf(l.dtxt) : ''}" oninput="A.posDisc(${i})" class="border rounded w-14 px-1 py-1"><select id="du_${i}" onchange="A.posDisc(${i})" class="border rounded px-1 py-1"><option value="₹" ${String(l.dtxt ?? '').includes('%') ? '' : 'selected'}>₹</option><option value="%" ${String(l.dtxt ?? '').includes('%') ? 'selected' : ''}>%</option></select><span class="flex-1"></span><button class="text-lg" onclick="A.posEdit(${i})">✏️</button><button class="text-lg text-red-500" onclick="A.posRm(${i})">🗑</button></div></div>`).join('')}</div>`;
}
/* ---- Purchase columns ---- */
/* net rate = what one piece really costs after spreading the cost over paid + free pieces; pre-tax removes the item's GST % */
const peNet = (l, it) => { const q = num(l.qty) + num(l.free), post = q > 0 ? num(l.qty) * num(l.cost) / q : 0; return { post: r2(post), pre: r2(post / (1 + num(it && it.gst) / 100)) }; };
const peProfitTxt = (l, it) => { const n = peNet(l, it), pf = r2((num(l.price) - n.post) * (num(l.qty) + num(l.free))); return `<span class="${pf < 0 ? 'text-red-600' : 'text-emerald-700'}">${money(pf)}</span>`; };
const peDefs = () => {
  const inp = (i, k, v, w) => `<input id="peL_${k}_${i}" type="number" min="0" step="any" value="${v || ''}" oninput="A.peSet(${i},'${k}',this.value)" class="border rounded ${w} px-1 py-0.5">`;
  return [
    { k: 'sno', label: 'S.No.', td: (l, i) => `<td class="text-slate-500">${i + 1}</td>` },
    { k: 'img', label: 'Image', td: (l, i, it) => `<td>${thumbImg(it.photo, 'w-9 h-9')}</td>` },
    { k: 'item', label: 'Item / Description', td: (l, i, it) => `<td class="min-w-[140px]"><div class="font-semibold">${esc(it.name)}</div><div class="text-[10px] text-slate-500">Current stock: ${num(it.sizeStock?.[l.size])}${it.color ? ' • ' + esc(it.color) : ''}</div></td>` },
    { k: 'bar', label: 'Barcode', td: (l, i, it) => `<td class="text-slate-500 whitespace-nowrap">${esc(barOf(it, l.size))}</td>` },
    { k: 'cat', label: 'Category', td: (l, i, it) => `<td class="whitespace-nowrap"><select id="peCat_${i}" class="border rounded px-1 py-0.5 text-xs max-w-[90px]" onchange="A.peCat(${i},this.value)" ${can('canCreateEditStock') ? '' : 'disabled'}>${catOptions(l.category ?? it.category ?? '')}</select>${can('canCreateEditStock') ? ` <button class="${BG} !px-1.5 !py-0" title="New category" onclick="A.catNew('peCat_${i}')">+</button>` : ''}</td>` },
    { k: 'var', label: 'Variant', td: (l, i, it) => `<td><select class="border rounded px-1 py-0.5 text-xs" onchange="A.peSet(${i},'size',this.value)">${peKeys(it).map(k => `<option value="${k}" ${l.size === k ? 'selected' : ''}>${esc(vLabel(it, k))}</option>`).join('')}</select></td>` },
    { k: 'qty', label: 'Qty', td: (l, i) => `<td class="whitespace-nowrap"><button class="${BG} !px-2 !py-0" onclick="A.peQty(${i},-1)">−</button> <input type="number" min="1" value="${l.qty}" oninput="A.peSet(${i},'qty',this.value)" class="border rounded w-14 text-center py-0.5"> <button class="${BG} !px-2 !py-0" onclick="A.peQty(${i},1)">+</button></td>` },
    { k: 'free', label: 'Free Qty', td: (l, i) => `<td>${inp(i, 'free', l.free, 'w-14')}</td>` },
    { k: 'mrp', label: 'MRP', td: (l, i) => `<td>${inp(i, 'mrp', l.mrp, 'w-16')}</td>` },
    { k: 'cost', label: 'Purchase Rate', td: (l, i) => `<td>${inp(i, 'cost', l.cost, 'w-16')}</td>` },
    { k: 'disc', label: 'Discount %', td: (l, i) => `<td>${inp(i, 'disc', l.disc ?? discOf(l.mrp, l.price), 'w-12')}</td>` },
    { k: 'gst', label: 'Tax / GST %', td: (l, i, it) => `<td class="whitespace-nowrap">${num(it && it.gst)}%</td>` },
    { k: 'sale', label: 'Rate (Sale)', td: (l, i) => `<td>${inp(i, 'price', l.price, 'w-16')}</td>` },
    { k: 'netpre', label: 'Net Rate (Pre-Tax)', td: (l, i, it) => `<td class="whitespace-nowrap" id="pn_pre_${i}">${money(peNet(l, it).pre)}</td>` },
    { k: 'netpost', label: 'Net Rate', td: (l, i, it) => `<td class="whitespace-nowrap" id="pn_post_${i}">${money(peNet(l, it).post)}</td>` },
    { k: 'total', label: 'Total (₹)', thc: 'text-right', td: (l, i) => `<td class="text-right font-bold whitespace-nowrap" id="pt_${i}">${money(l.qty * l.cost)}</td>` },
    { k: 'profit', label: 'Margin / Profit', thc: 'text-right', td: (l, i, it) => `<td class="text-right whitespace-nowrap font-semibold" id="pn_prof_${i}">${peProfitTxt(l, it)}</td>` },
    { k: 'act', label: 'Actions', always: true, td: (l, i) => `<td><button class="text-red-500" title="Remove" onclick="A.peRm(${i})">🗑</button></td>` }
  ];
};
/* ---- shared "Customize Columns" panel (drag & drop, fixed columns, reset) ---- */
const COLCFG = { pos: { V: () => VIEW, defs: posDefs, key: 'posView', def: POS_DEF, redo: () => posRender() }, pur: { V: () => PVIEW, defs: peDefs, get key() { return colKey('pur'); }, def: PE_DEF, redo: () => peRender() }, inv: { V: () => IVIEW, defs: invDefs, get key() { return colKey('inv'); }, def: INV_DEF, redo: () => renderPage() } };
const colSave = k => LS.set(COLCFG[k].key, COLCFG[k].V());
function colPanel(kind) {
  const C = COLCFG[kind], V = C.V(), defs = C.defs();
  return `<div class="absolute right-3 top-14 z-30 w-72 bg-white border rounded-xl shadow-xl p-3 text-sm max-h-[70vh] overflow-y-auto"><div class="flex justify-between items-center mb-1"><b>Customize Columns</b><button class="text-indigo-600 text-xs font-semibold" onclick="A.colReset('${kind}')">Reset</button></div><div class="text-[11px] text-slate-500 mb-1">Tick = show • drag ⠿ (or ▲▼) to reorder</div>
  ${colsOrder(V, defs).map(k => defs.find(d => d.k === k)).filter(d => d && (!d.ok || d.ok())).map(d => `<div draggable="true" ondragstart="A.colDrag(event,'${d.k}')" ondragover="event.preventDefault()" ondrop="A.colDrop(event,'${kind}','${d.k}')" class="flex items-center gap-2 py-1 border-b border-slate-100"><span class="cursor-grab text-slate-400 select-none">⠿</span><label class="flex-1 flex items-center gap-2 ${d.always ? 'opacity-60' : 'cursor-pointer'}"><input type="checkbox" ${colOn(V, d) ? 'checked' : ''} ${d.always ? 'disabled' : ''} onchange="A.colView('${kind}','${d.k}',this.checked)"> ${d.label}</label><button class="text-xs px-1" onclick="A.colMove('${kind}','${d.k}',-1)">▲</button><button class="text-xs px-1" onclick="A.colMove('${kind}','${d.k}',1)">▼</button></div>`).join('')}
  <div class="mt-2 flex items-center gap-2"><label class="text-xs font-semibold">Fixed columns</label><select class="border rounded px-2 py-1 text-sm" onchange="A.colFix('${kind}',this.value)">${[0, 1, 2, 3].map(n => `<option ${num(V.fixed) === n ? 'selected' : ''}>${n}</option>`).join('')}</select></div><button class="${BG} w-full mt-2 !py-1" onclick="A.colClose('${kind}')">Close</button></div>`;
}
A.colView = (kind, k, on) => { const V = COLCFG[kind].V(); V[k] = !!on; if (kind === 'pos' && k === 'profit') S.pos.showProfit = !!on; colSave(kind); COLCFG[kind].redo(); if (kind === 'pos') posGridRefresh(); };
A.colMove = (kind, k, dir) => { const C = COLCFG[kind], V = C.V(), defs = C.defs(), o = colsOrder(V, defs), vis = o.filter(x => { const d = defs.find(z => z.k === x); return !d.ok || d.ok(); }), i = vis.indexOf(k), j = i + dir; if (i < 0 || j < 0 || j >= vis.length) return; const a = o.indexOf(k), b = o.indexOf(vis[j]); o.splice(a, 1); o.splice(b, 0, k); V.order = o; colSave(kind); C.redo(); };
A.colDrag = (e, k) => { try { e.dataTransfer.setData('text/plain', k); e.dataTransfer.effectAllowed = 'move'; } catch (x) { } };
A.colDrop = (e, kind, to) => { e.preventDefault(); const from = e.dataTransfer.getData('text/plain'); if (!from || from === to) return; const C = COLCFG[kind], V = C.V(), o = colsOrder(V, C.defs()); o.splice(o.indexOf(from), 1); o.splice(o.indexOf(to), 0, from); V.order = o; colSave(kind); C.redo(); };
A.colFix = (kind, n) => { COLCFG[kind].V().fixed = Math.max(0, Math.floor(num(n))); colSave(kind); COLCFG[kind].redo(); };
A.colReset = kind => { const C = COLCFG[kind], V = C.V(); Object.assign(V, C.def, { order: [], fixed: 0 }); if (kind === 'pos') S.pos.showProfit = false; colSave(kind); C.redo(); if (kind === 'pos') posGridRefresh(); };
A.colClose = kind => { if (kind === 'pos') S.pos.colOpen = false; else if (kind === 'inv') S.inv.colOpen = false; else PE.colOpen = false; COLCFG[kind].redo(); };
A.peCols = () => { colsEnsure(); PE.colOpen = !PE.colOpen; peRender(); };
A.invCols = () => { colsEnsure(); S.inv.colOpen = !S.inv.colOpen; renderPage(); };
function stickCols(root, n) {
  const t = root && root.querySelector('table'); n = Math.floor(num(n)); if (!t || n < 1) return;
  const ths = [...t.querySelectorAll('thead th')]; let left = 0;
  for (let c = 0; c < Math.min(n, ths.length - 1); c++) { const w = ths[c].offsetWidth; t.querySelectorAll('tr').forEach(tr => { const cell = tr.children[c]; if (!cell || cell.colSpan > 1) return; const hd = tr.parentElement.tagName === 'THEAD'; Object.assign(cell.style, { position: 'sticky', left: left + 'px', zIndex: hd ? 3 : 2, background: hd ? '#f8fafc' : '#fff' }); }); left += w; }
}
const afterTbl = (sel, n) => { if (!isMob()) stickCols($(sel), n); };
{ const r0 = posRender; posRender = () => { r0(); afterTbl('#posTbl', VIEW.fixed); }; const p0 = peRender; peRender = () => { p0(); afterTbl('#peTbl', PVIEW.fixed); }; }
{ const a = PAGES.pos; PAGES.pos = () => { const r = a(); const x = r.after; r.after = () => { x && x(); afterTbl('#posTbl', VIEW.fixed); }; return r; }; const b = PAGES.purchase; PAGES.purchase = () => { const r = b(); const x = r.after; r.after = () => { x && x(); afterTbl('#peTbl', PVIEW.fixed); }; return r; }; }

/* ---- where the last scanned / added item goes: top or bottom ---- */
const scanTop = () => LS.get('scanPos', 'top') !== 'bottom';
const scanPosLbl = () => scanTop() ? '⬆ Newest on top' : '⬇ Newest at bottom';
A.scanPosToggle = () => { LS.set('scanPos', scanTop() ? 'bottom' : 'top'); document.querySelectorAll('.sp-btn').forEach(b => b.textContent = scanPosLbl()); toast(scanTop() ? 'New items are added at the TOP of the list' : 'New items are added at the BOTTOM of the list', 'info'); };
const bumpLine = (arr, L) => { const i = arr.indexOf(L); if (i >= 0) arr.splice(i, 1); if (scanTop()) arr.unshift(L); else arr.push(L); };
const flashRow = k => setTimeout(() => { HL[k] = ''; document.querySelectorAll('.row-hl').forEach(e => e.classList.remove('row-hl')); }, 1500);
{
  const add0 = A.posAdd;
  A.posAdd = (id, key) => {
    const L0 = S.pos.cart.find(l => l.itemId === id && l.size === key), q0 = L0 ? num(L0.qty) : -1, n0 = S.pos.cart.length;
    add0(id, key);
    const L = S.pos.cart.find(l => l.itemId === id && l.size === key); if (!L || (L0 && num(L.qty) === q0 && S.pos.cart.length === n0)) return;
    bumpLine(S.pos.cart, L); HL.pos = id + '|' + key; posRender(); flashRow('pos');
    const sc = $('#posTbl .overflow-auto'); if (sc) sc.scrollTop = scanTop() ? 0 : sc.scrollHeight;
  };
  const pe0 = peAddLine;
  peAddLine = (it, key) => {
    key = key || peDefKey(it); pe0(it, key);
    const L = PE.lines.find(l => l.itemId === it.id && l.size === key); if (!L) return;
    bumpLine(PE.lines, L); HL.pur = it.id + '|' + key; peRender(); flashRow('pur');
    const sc = $('#peTbl .overflow-auto'); if (sc) sc.scrollTop = scanTop() ? 0 : sc.scrollHeight;
  };
}
/* ---- purchase price inside the POS search list (can be hidden) ---- */
const ppOn = () => can('canViewCostPrice') && LS.get('showPP', true) !== false;
const ppLbl = () => ppOn() ? '👁 PP: ON' : '🙈 PP: OFF';
A.togglePP = () => { LS.set('showPP', !(LS.get('showPP', true) !== false)); document.querySelectorAll('.pp-btn').forEach(b => b.textContent = ppLbl()); posGridRefresh(); };

/* ---- shell: grouped / collapsible sidebar, bottom bar on phones, close app ---- */
A.navGrp = id => { const o = LS.get('navOpen', {}); o[id] = !o[id]; LS.set('navOpen', o); const nv = $('#side nav'); if (nv) { nv.innerHTML = navHTML(navAllowed()); updateBadges(); } };
A.navMini = () => { LS.set('navMini', !LS.get('navMini', false)); const s = $('#side'); if (s) s.classList.toggle('mini', LS.get('navMini', false)); const nv = $('#side nav'); if (nv) { nv.innerHTML = navHTML(navAllowed()); updateBadges(); } };
function botNavHTML() {
  const al = navAllowed(), pick = ['dashboard', 'pos', 'sales', 'inventory'].map(id => al.find(n => n.id === id)).filter(Boolean);
  return `<nav id="botnav" class="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white border-t flex">${pick.map(n => { const m = /^(\S+)\s+([\s\S]*)$/.exec(n.label) || [0, '•', n.label]; return `<button data-p="${n.id}" class="flex-1 py-1.5 text-center text-[11px] text-slate-600" onclick="A.go('${n.id}')"><div class="text-lg leading-none">${m[1]}</div>${esc(m[2].replace(/ \(.*/, '').split(' ')[0])}</button>`; }).join('')}<button class="flex-1 py-1.5 text-center text-[11px] text-slate-600" onclick="A.menu()"><div class="text-lg leading-none">☰</div>More</button></nav>`;
}
{
  const ub0 = updateBadges; updateBadges = () => { ub0(); document.querySelectorAll('#botnav [data-p]').forEach(b => b.classList.toggle('!text-indigo-700', b.dataset.p === S.page)); };
  const as0 = applySide; applySide = () => { as0(); const s = $('#side'); if (s) s.classList.toggle('mini', !!LS.get('navMini', false)); document.body.classList.toggle('fsmode', S.page === 'pos' || S.page === 'purchase'); };
  let wasMob = isMob(); window.addEventListener('resize', () => { const m = isMob(); if (m !== wasMob) { wasMob = m; if (S.user && $('#content') && !$('#modal')) renderPage(); } });
}
A.closeApp = () => modal('Close app?', `<div class="text-center space-y-3"><div class="text-lg">আপনি কি সফটওয়্যারটি বন্ধ করতে চান?<br><span class="text-sm text-slate-500">Close the app?</span></div><div class="flex gap-2 justify-center"><button class="${BG}" onclick="A.closeModal()">No</button><button class="${BR}" onclick="A.closeAppGo()">Yes, close</button></div></div>`);
A.closeAppGo = () => {
  closeModal(); try { if (document.fullscreenElement) document.exitFullscreen(); } catch (e) { }
  window.close();
  setTimeout(() => { if (!window.closed) $('#app').innerHTML = `<div class="min-h-screen flex items-center justify-center p-6 text-center"><div class="bg-white rounded-2xl shadow p-8 max-w-sm"><div class="text-5xl">👋</div><div class="font-bold text-lg mt-2">এখন উইন্ডোটি বন্ধ করতে পারেন</div><p class="text-sm text-slate-500 mt-1">You can close this window now.</p><button class="${BP} mt-4" onclick="location.reload()">Open again</button></div></div>`; }, 300);
};

/* ---- online store: photo zoom + share, my orders ---- */
A.zoomX = closeZoom;
A.shZoom = (id, n) => {
  const i = SH.items.find(x => x.id === id); if (!i) return; const ph = shPhotos(i); if (!ph.length) return;
  n = ((num(n) % ph.length) + ph.length) % ph.length; closeZoom();
  const link = base() + '?store=' + encodeURIComponent(SID) + '&p=' + encodeURIComponent(id), price = (shKeys(i).length ? Math.min(...shKeys(i).map(k => priceOf(i, k))) : num(i.price)), text = `${i.name} — ${money(price)}\n${link}`;
  const z = document.createElement('div'); z.id = 'zoom'; z.onclick = closeZoom;
  z.innerHTML = `<button onclick="event.stopPropagation();A.zoomX()">×</button><img src="${esc(ph[n])}" style="height:76vh" onclick="event.stopPropagation()">
    <div style="position:absolute;left:0;right:0;bottom:10px;display:flex;flex-wrap:wrap;gap:8px;justify-content:center;align-items:center;padding:0 8px" onclick="event.stopPropagation()">
    ${ph.length > 1 ? `<a href="#" style="background:#fff;border-radius:999px;padding:6px 14px;font-weight:700" onclick="event.preventDefault();A.shZoom('${id}',${n - 1})">‹</a><span style="color:#fff;font-size:13px">${n + 1}/${ph.length}</span><a href="#" style="background:#fff;border-radius:999px;padding:6px 14px;font-weight:700" onclick="event.preventDefault();A.shZoom('${id}',${n + 1})">›</a>` : ''}
    <a href="#" style="background:#16a34a;color:#fff;border-radius:999px;padding:6px 14px;font-weight:700" onclick="event.preventDefault();A.shShareProd('${id}',${n},'wa')">WhatsApp</a>
    <a href="#" style="background:#1877f2;color:#fff;border-radius:999px;padding:6px 14px;font-weight:700" onclick="event.preventDefault();A.shShareProd('${id}',${n},'fb')">Facebook</a>
    ${navigator.share ? `<a href="#" style="background:#fff;border-radius:999px;padding:6px 14px;font-weight:700" data-n="${esc(i.name)}" data-u="${esc(link)}" onclick="event.preventDefault();navigator.share({title:this.dataset.n,text:this.dataset.n,url:this.dataset.u}).catch(()=>{})">Share…</a>` : ''}</div>`;
  document.body.appendChild(z);
};
const MYO = () => { try { return JSON.parse(localStorage.getItem('myOrders_' + SID) || '[]'); } catch (e) { return []; } };
A.shMy = async () => {
  const l = MYO(); modal('📦 My Orders', `<div id="mo_l" class="space-y-2"><div class="text-center text-slate-400 py-6">${l.length ? 'Loading…' : 'No orders from this phone yet.'}</div></div>`);
  if (!l.length) return;
  const out = [];
  for (const m of l) { try { const d = await getDoc(sdoc('online_orders', m.id)); out.push(d.exists() ? { ...d.data(), _id: m.id, _otp: d.data().status === 'Out for Delivery' ? await shGetOtp(m.id) : '' } : { no: m.no, ts: m.ts, _gone: 1 }); } catch (e) { out.push({ no: m.no, ts: m.ts, _err: 1 }); } }
  const el = $('#mo_l'); if (!el) return;
  el.innerHTML = out.map(o => o._gone || o._err ? `<div class="border rounded-lg p-2 text-sm"><b>${esc(o.no)}</b> <span class="text-xs text-slate-400">${o._err ? 'status could not be loaded' : 'order not found'}</span></div>` :
    `<div class="border rounded-lg p-3 text-sm"><div class="flex justify-between items-center"><b>${esc(o.no)}</b><span class="chip ${stColor(o.status)}">${esc(o.status)}</span></div><div class="text-xs text-slate-500">${fdt(o.ts)} • ${money(o.total)} • ${o.type === 'pickup' ? 'Store pickup' : 'Home delivery'}</div><div class="mt-2 divide-y border-t">${(o.lines || []).map(x => shMyLine(x)).join('')}</div>${o.status === 'Out for Delivery' ? shBoyCard(o) : ''}${o.status === 'Out for Delivery' ? (o._otp ? `<div class="mt-2 rounded-lg bg-indigo-50 border border-indigo-200 p-2 text-center"><div class="text-[11px] text-slate-600">🔐 Your delivery OTP — tell it to the delivery person only when you receive the parcel</div><div class="text-3xl font-extrabold tracking-[.3em] text-indigo-700">${esc(o._otp)}</div></div>` : `<div class="text-xs mt-1 text-slate-500">🔐 Your delivery OTP was sent on WhatsApp. Verify your mobile (Track my order) to see it here.</div>`) : ''}${o.deliveryNote ? `<div class="text-xs mt-1 text-slate-600">📝 ${esc(o.deliveryNote)}</div>` : ''}${o.status === 'Delivered' && retOk(o) ? `<button class="${BG} mt-2 !py-1" data-n="${esc(o.no)}" data-p="${esc(o.buyerPhone || '')}" onclick="A.shRetForm(this.dataset.n,this.dataset.p)">↩ Request return</button>` : ''}</div>`).join('') + (SH.st.whatsapp ? `<a class="${BGR} inline-block mt-2" target="_blank" href="https://wa.me/${esc(SH.st.whatsapp)}">💬 Message the shop</a>` : '') + `<button class="${BG} mt-2 ml-2" onclick="A.shMy()">⟳ Refresh</button>`;
};



/* ===== Update: top bar, cash breakdown, label drag, Excel, invoice name ===== */
const hist = [];
const go0 = A.go; A.go = p => { if (p !== S.page) hist.push(S.page); go0(p); };
A.back = () => { closeModal(); const p = hist.pop(); if (p) go0(p); };
function topRowInner() {
  const ph = esc(PAYMENT.supportPhone || ''), w = PAYMENT.supportWhatsapp, d = S.store && !S.lock && S.user && !S.user.isDelivery ? daysLeft(S.store) : 99;
  const chip = d <= REMIND_DAYS ? `<span class="bg-amber-200 text-amber-900 rounded-full px-2 py-0.5 font-semibold whitespace-nowrap">⏰ <span class="hidden sm:inline">Subscription expires in </span>${d} day${d === 1 ? '' : 's'}${isOwner() ? ` <button class="underline font-bold ml-1" onclick="A.renewForm()">Renew Now</button>` : ''}</span>` : '';
  return `<button class="tb-b !bg-white/20 !text-white font-bold" onclick="A.back()">← Back</button>${chip}<span class="flex-1"></span>${ph ? `<a class="tb-b !bg-gradient-to-r !from-amber-300 !to-yellow-400 !text-indigo-950 shadow font-bold" href="tel:${ph}">🎧<span class="hidden sm:inline"> ${ph}</span> 📞</a>` : ''}${w ? `<button class="tb-b !bg-gradient-to-r !from-green-400 !to-emerald-500 !text-white shadow animate-pulse" onclick="A.complaintForm()">😟<span class="hidden sm:inline"> WhatsApp অভিযোগ</span> 💬</button>` : ''}<button class="tb-b !bg-white/20 !text-white" title="Minimise — the app stays open in the background; your bill and cart are kept" onclick="A.minApp()">—</button><button class="tb-b !bg-white/20 !text-white" id="tbMax" title="Full screen / restore" onclick="A.maxApp()">⛶</button><button class="tb-b !bg-red-600 !text-white" title="Close app" onclick="A.closeApp()">✕</button>`;
}
function topBar() { return `<div id="topRow" class="flex items-center gap-2 px-3 py-1.5 mt-1 bg-gradient-to-r from-indigo-600 via-fuchsia-600 to-rose-500 text-white text-sm" style="min-height:40px;padding-top:max(6px,env(safe-area-inset-top))">${topRowInner()}</div>`; }
A.cashCalc = () => {
  const t = today(), m = cashMap(), c = m[t] || ZERO;
  const rows = [['আগের ক্যাশ (Opening)', openingCash(t, m)], ['+ ক্যাশ সেল', c.sales], ['+ কাস্টমার বাকি জমা (ক্যাশ)', c.due], ['− মাল কেনা', -c.pur], ['− সাপ্লায়ার পেমেন্ট', -c.sup], ['− খরচ', -c.exp], ['− রিটার্ন ফেরত', -c.ret], ['ড্রয়ারে মোট ক্যাশ', closingCash(t, m)]];
  modal('Cash in Hand', `<table class="tbl">${rows.map(([k, v]) => `<tr><td>${k}</td><td class="text-right font-semibold">${money(v)}</td></tr>`).join('')}</table><p class="text-xs mt-2">PhonePe/UPI/Card ড্রয়ারের ক্যাশে ধরা হয় না।</p>`);
};

A.bcField = (k, v) => { bcState().fields[k] = !!v; bcProfSave(); bcRefresh(); };

document.addEventListener('pointerdown', e => {
  const el = e.target.closest?.('#bcPrev [data-k]'); if (!el) return;
  e.preventDefault();
  const k = el.dataset.k, lbl = el.closest('.bcl'), t = bcTune(k), px = lbl.getBoundingClientRect().width / parseFloat(lbl.style.width);
  const x0 = e.clientX, y0 = e.clientY; let x = t.x, y = t.y;
  const base = el.style.transform.replace(/translate\([^)]*\)/, '');
  const move = ev => { x = r2(num(t.x) + (ev.clientX - x0) / px); y = r2(num(t.y) + (ev.clientY - y0) / px); el.style.transform = `translate(${x}mm,${y}mm) ${base}`; };
  const stop = () => {
    removeEventListener('pointermove', move); removeEventListener('pointerup', stop); removeEventListener('pointercancel', stop);
    A.bcTuneSet(k, 'x', x); A.bcTuneSet(k, 'y', y);
    if ($('#pbCtl')) $('#pbCtl').innerHTML = pbCtlHTML(); else renderPage();
    bcRefresh();
  };
  addEventListener('pointermove', move); addEventListener('pointerup', stop); addEventListener('pointercancel', stop);
});

/* shrink label text until it is not cut off */
const draw0 = drawBarcodes; drawBarcodes = root => {
  draw0(root);
  root.querySelectorAll('.bcl>div:not(.bcl-2)').forEach(d => { let f = parseFloat(getComputedStyle(d).fontSize); while (d.clientWidth && d.scrollWidth > d.clientWidth && f > 4) d.style.fontSize = (f -= .5) + 'px'; });
};

/* every export as a real Excel file */
const csv0 = csvDownload; csvDownload = (name, head, rows) => {
  if (!window.XLSX) return csv0(name, head, rows);
  const wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([head, ...rows]), 'Data'); XLSX.writeFile(wb, name + '.xlsx');
};

/* invoice store name: size and position (saved on this device) */
A.nameStyle = (k, v) => { PS[k] = v; bcTuneSave(); };
const ps0 = printSettingsHTML; printSettingsHTML = (...a) => `<div class="p-2 flex flex-wrap gap-3 text-sm">
  <label>ইনভয়েসে স্টোর নামের সাইজ % <input type="number" min="60" max="250" step="10" class="border rounded w-20" value="${num(PS.nameSize) || 100}" onchange="A.nameStyle('nameSize',this.value)"></label>
  <label>জায়গা <select class="border rounded" onchange="A.nameStyle('nameAlign',this.value)">${['left', 'center', 'right'].map(v => `<option ${(PS.nameAlign || 'center') === v ? 'selected' : ''}>${v}</option>`).join('')}</select></label></div>` + ps0(...a);


/* =====================================================================
   UPDATE 7 — top-bar minimise, cart clear / safe Back, store UPI, delivery OTP, per-store WhatsApp
   (everything below is additive; earlier features are untouched)
   ===================================================================== */

/* ---------- 1. minimise / maximise (nothing is reloaded, so the bill and cart are kept) ---------- */
A.minApp = () => {
  try { if (document.fullscreenElement) { document.exitFullscreen(); return; } } catch (e) { }     // first leave full-screen
  document.body.classList.add('app-min');
  let p = $('#minPill'); if (!p) { p = document.createElement('div'); p.id = 'minPill'; p.onclick = () => A.restoreApp(); document.body.appendChild(p); }
  const n = S.pos?.cart?.length || 0;
  p.textContent = '🧾 ' + (S.settings?.storeName || 'Rak Book') + (n ? ' • ' + n + ' item(s) in cart' : '') + ' — tap to restore';
};
A.restoreApp = () => { document.body.classList.remove('app-min'); const p = $('#minPill'); if (p) p.remove(); const q = $('#posQ'); if (q && S.page === 'pos') q.focus(); };
A.maxApp = () => { try { if (document.fullscreenElement) document.exitFullscreen(); else (document.documentElement.requestFullscreen || (() => Promise.reject()))().catch(() => toast('Full screen is not allowed by this browser', 'info')); } catch (e) { } };
document.addEventListener('fullscreenchange', () => { const b = $('#tbMax'); if (b) b.textContent = document.fullscreenElement ? '🗗' : '⛶'; });

/* ---------- 3. clear cart + safe Back ---------- */
A.posClearCart = () => {
  const c = posCalc(); if (!c.lines.length) return toast('The cart is already empty', 'info');
  modal('🗑 Clear the whole cart?', `<div class="text-center space-y-3"><div class="text-sm">${c.lines.length} line(s) • ${c.qty} pcs • <b>${money(c.total)}</b> will be removed and every total reset to ₹0.${S.pos.editId ? '<br><span class="text-amber-700">You are editing an old bill — clearing also stops that edit.</span>' : ''}</div><div class="flex gap-2 justify-center"><button class="${BG}" onclick="A.closeModal()">No, keep it</button><button class="${BR}" onclick="A.posClearCartGo()">Yes, clear cart</button></div></div>`);
};
A.posClearCartGo = () => { closeModal(); A.posClear(); toast('Cart cleared'); const q = $('#posQ'); if (q) q.focus(); };
const backGo = () => { const p = hist.pop(); if (p) return go0(p); const nav = navAllowed(); go0(nav.find(n => n.id === 'dashboard') ? 'dashboard' : nav[0]?.id || 'dashboard'); };
A.back = () => {
  closeModal();
  if (S.page === 'pos' && S.pos.cart.length) return modal('Items are still in the cart', `<div class="space-y-3"><div class="text-sm text-slate-600">${S.pos.cart.length} line(s) • <b>${money(posCalc().total)}</b> — what should happen to this bill?</div>
    <button class="${BR} w-full py-3" onclick="A.backLeave('clear')">🗑 Leave &amp; Clear Cart</button>
    <button class="${BP} w-full py-3" onclick="A.backLeave('hold')">⏸ Save as Hold / Draft, then leave</button>
    <button class="${BG} w-full py-3" onclick="A.closeModal()">Stay on this bill</button></div>`);
  backGo();
};
A.backLeave = mode => {
  if (mode === 'hold') {
    if (S.pos.editId) return toast('Save or stop editing the old bill first (or choose Leave & Clear Cart)', 'err');
    const l = heldBills(); l.unshift(holdSnapshot('')); LS.set(heldKey(), l.slice(0, 50)); toast('Bill saved in Held Bills');
  }
  closeModal(); A.posClear(); backGo();
};

/* ---------- 4. barcode: live duplicate warning while typing / scanning ---------- */
A.skuCheck = (el, id) => {
  const c = String(el.value || '').trim(); if (!c) return;
  try { checkBarcode(c, '', usedCodes(id || '')); el.classList.remove('border-red-500', 'ring-2', 'ring-red-400'); }
  catch (e) { toast(e.message, 'err'); el.classList.add('border-red-500', 'ring-2', 'ring-red-400'); }
};

/* ---------- 6. store-specific UPI (online store checkout) ---------- */
const upiQrPrev = src => src ? `<div class="flex items-center gap-2"><img src="${esc(src)}" class="h-20 rounded border bg-white" alt="QR"><button type="button" class="${BR} !py-1" onclick="A.upiQrClear()">Remove</button></div>` : '<span class="text-xs text-slate-400">No image uploaded</span>';
A.upiQrPick = input => run(async () => { const f = input.files && input.files[0]; if (!f) return; S.upiQrDraft = await compressImage(f, 500, 60000); const e = $('#s_upiqp'); if (e) e.innerHTML = upiQrPrev(S.upiQrDraft); });
A.upiQrClear = () => { S.upiQrDraft = ''; const e = $('#s_upiqp'); if (e) e.innerHTML = upiQrPrev(''); const f = $('#s_upiq'); if (f) f.value = ''; };
function shPayBlock() {
  const st = SH.st; if (!String(st.upiId || '').trim() && !st.upiQr) return '<div class="text-xs text-slate-500">Payment: Cash / UPI on delivery or pickup.</div>';
  return `<div class="border rounded-lg p-2 space-y-2"><div class="text-xs font-semibold">Payment method</div>
    <label class="flex items-center gap-2 text-sm"><input type="radio" name="pm" value="cod" checked onchange="A.shPm()"> 💵 Pay on delivery / pickup</label>
    <label class="flex items-center gap-2 text-sm"><input type="radio" name="pm" value="upi" onchange="A.shPm()"> 📲 Pay now by UPI</label><div id="co_upi" class="hidden space-y-2"></div></div>`;
}
A.shPm = () => {
  const box = $('#co_upi'); if (!box) return; const on = document.querySelector('input[name=pm]:checked')?.value === 'upi';
  box.classList.toggle('hidden', !on); const cb = $('#co_btn'); if (cb) cb.textContent = on ? '✅ Place Order (UPI payment)' : 'Place Order'; if (!on) return;
  const st = SH.st, list = upiAccounts(st), n = list.length || 1, acc = list[(SH.upiIdx || 0) % n] || {}, nm = acc.name || st.storeName, t = shTotals(otype()).total, pv = payProvider(st);
  const link = pv.intent(st, acc, t, 'Order at ' + (st.storeName || 'store')), fixed = st.upiFixedAmt === true;
  box.innerHTML = `<div class="text-center space-y-2"><div class="text-xs text-slate-500">Pay <b class="text-base text-emerald-700">${money(t)}</b> to <b>${esc(nm)}</b>${fixed ? '' : ' <span class="text-amber-700">(enter this amount in your UPI app)</span>'}</div>
    ${acc.id && SH.qrShop && acc.qr ? `<img src="${esc(acc.qr)}" class="mx-auto max-w-[230px] rounded-lg border" alt="Shop QR"><div class="text-xs">UPI ID: <b>${esc(acc.id)}</b> — scan and enter ${money(t)}</div>` : acc.id ? `<div class="inline-block bg-white border-4 border-indigo-200 rounded-xl p-2">${qrImg(link, 200) || ''}</div><div class="text-xs">UPI ID: <b>${esc(acc.id)}</b> <button type="button" class="${BG} !py-0.5 !px-2 ml-1" data-v="${esc(acc.id)}" onclick="A.cpv(this.dataset.v)">Copy UPI ID</button></div><a class="${BGR} inline-block" href="${esc(link)}">📱 Pay via UPI App</a>`
      : acc.qr ? `<img src="${esc(acc.qr)}" class="mx-auto max-w-[220px] rounded-lg border" alt="UPI QR"><div class="text-xs text-slate-500">Scan with any UPI app and enter ${money(t)}</div>` : '<div class="text-xs text-red-600">UPI is not set up — choose Pay on delivery</div>'}</div>
    <div class="rounded-lg border border-amber-300 bg-amber-50 p-2 text-xs space-y-1.5"><div class="font-semibold text-amber-800">⚠ Payment declined / not going through?</div><div class="text-amber-900">Common reasons: wrong amount typed, bank daily limit, UPI app or bank server busy, or the app refusing a pre-filled link. Try again, use another UPI app, scan the Shop QR${st.codOn !== false ? ', or choose Pay on delivery' : ''}.</div><div class="flex flex-wrap gap-1.5">${acc.id ? `<a class="${BG} !py-1" href="${esc(link)}">🔄 Retry in UPI app</a>` : ''}${acc.qr && acc.id ? `<button type="button" class="${BG} !py-1" onclick="A.shShopQr()">${SH.qrShop ? '↩ Show generated QR' : '📷 Show Shop QR'}</button>` : ''}${list.length > 1 ? `<button type="button" class="${BG} !py-1" onclick="A.shUpiNext()">🔁 Try another UPI (${(SH.upiIdx || 0) % n + 1}/${n})</button>` : ''}${st.codOn !== false ? `<button type="button" class="${BG} !py-1" onclick="A.shUpiCod()">💵 Pay on delivery / pickup instead</button>` : ''}</div></div>
    <div class="grid sm:grid-cols-2 gap-2"><div><label class="${LBL}">Payment reference / UTR (optional)</label><input id="co_ref" class="${IN}" maxlength="30" autocomplete="off" placeholder="only if you have it"></div><div><label class="${LBL}">Payment screenshot (optional)</label><input id="co_shot" type="file" accept="image/jpeg,image/png,image/webp" class="${IN}"></div></div><div class="text-[11px] text-slate-500">Your order is saved as “Pending shop verification” — the shop confirms the payment. Reference and screenshot are optional.</div>`;
};
A.shShopQr = () => { SH.qrShop = !SH.qrShop; A.shPm(); };
A.shUpiNext = () => { SH.upiIdx = (SH.upiIdx || 0) + 1; A.shPm(); };
A.shUpiCod = () => { const r = document.querySelector('input[name=pm][value=cod]'); if (r) r.checked = true; A.shPm(); toast('Switched to Pay on delivery / pickup', 'info'); };
function upiPayLine(o) {
  if (o.payMethod !== 'upi' && !o.upiPaid) return '';
  const bits = [];
  if (o.payMethod === 'upi') bits.push(`📲 Customer chose <b>UPI</b>${o.upiIdUsed ? ' • to <b>' + esc(o.upiIdUsed) + '</b>' : ''} • <span class="chip bg-amber-100 text-amber-700">${esc(o.payStatus || 'PENDING_PAYMENT_CONFIRMATION')}</span>${o.upiUtr ? ' • UTR ' + esc(o.upiUtr) : ''}`);
  if (o.upiPaid) bits.push(`✅ Delivery boy collected it online${o.payMethod !== 'upi' && o.upiUtr ? ' • UTR <b>' + esc(o.upiUtr) + '</b>' : ''}`);
  const shot = (o.proofUrl || o.payShot) ? `<img src="${esc(o.proofUrl || o.payShot)}" data-zoom="1" title="Click to zoom" class="w-10 h-10 rounded object-cover inline-block ml-1 cursor-zoom-in align-middle">` : '';
  const ver = o.payMethod === 'upi' && !o.payVerified && o.payMode !== 'Prepaid' && can('canManageOrders') ? `<button class="${BGR} !py-0.5 !px-2 ml-1" onclick="A.upiVerify('${o.id}')">✔ Mark as Paid</button><button class="${BR} !py-0.5 !px-2 ml-1" onclick="A.upiReject('${o.id}')">✖ Reject / Retry</button>` : (o.payVerified ? ' <span class="chip bg-emerald-100 text-emerald-700">verified</span>' : '');
  return `<div class="text-xs mt-1 bg-emerald-50 border border-emerald-200 rounded p-1.5">${bits.join('<br>')}${shot}${ver}</div>`;
}
A.upiVerify = id => run(async () => { if (!can('canManageOrders')) throw new Error('No permission'); await updateDoc(sdoc('online_orders', id), { payMode: 'Prepaid', payVerified: true, payStatus: 'PAID', payVerifiedAt: Date.now(), updatedAt: Date.now() }); toast('Marked as paid — the delivery boy will collect ₹0'); });
A.upiReject = id => run(async () => {
  if (!can('canManageOrders')) throw new Error('No permission'); const o = S.orders.find(x => x.id === id); if (!o) return; const note = prompt('Reason for the customer (optional):', 'Payment not received') ; if (note === null) return;
  await updateDoc(sdoc('online_orders', id), { payMethod: 'cod', payMode: 'COD', payVerified: false, payStatus: 'PAYMENT_REJECTED', payRejectNote: note, paymentMethod: 'COD', updatedAt: Date.now() });
  toast('Payment rejected — order switched to Pay on delivery'); window.open(wa(o.customer?.phone, `Hello ${o.customer?.name || ''}, we could not confirm the online payment for order ${o.no} (${S.settings.storeName}).${note ? ' ' + note + '.' : ''} Your order is switched to *Pay on delivery*, or you can pay again on our UPI and tell us.`), '_blank');
});

/* ---------- 7 + 8. delivery boy: UPI QR collection, OTP on "Out for Delivery", resend, verify ---------- */
const genOtp = () => String(100000 + (crypto.getRandomValues(new Uint32Array(1))[0] % 900000));
const otpDoc = (o, otp, resends, now) => ({ otp, orderNo: o.no, buyerPhone: o.buyerPhone || String(o.customer?.phone || '').replace(/\D/g, '').slice(-10), storeId: SID, resends, sentAt: now, createdAt: now });
async function shGetOtp(id) { try { const d = await getDoc(sdoc('delivery_otps', id)); return d.exists() ? String(d.data().otp || '') : ''; } catch (e) { return ''; } }
const OTP_COOLDOWN = 30, OTP_MAX_RESEND = 3;

/* admin / staff changes the status */
A.ordSt = (id, st) => run(async () => {
  if (!can('canManageOrders')) throw new Error('No permission');
  const o = S.orders.find(x => x.id === id), now = Date.now(); let otp = '';
  if (o && o.payMethod === 'upi' && !o.payVerified && ['Confirmed', 'Out for Delivery'].includes(st) && !confirm('⚠ The online payment of ' + o.no + ' is NOT confirmed yet.\nCheck your bank / UPI app and press "✔ Mark as Paid" first.\n\nContinue anyway?')) return;
  if (st === 'Out for Delivery' && o && o.type !== 'pickup') {            // the OTP is created ONLY now, never when the order is placed
    otp = genOtp(); await setDoc(sdoc('delivery_otps', id), otpDoc(o, otp, 0, now));
    const bu = S.users.find(x => x.id === o.assignedDeliveryBoyId);
    await updateDoc(sdoc('online_orders', id), { status: st, otpSentAt: now, otpResends: 0, ...(bu ? { boyName: bu.name || '', boyPhone: bu.phone || '' } : {}), updatedAt: now });
  } else await updateDoc(sdoc('online_orders', id), { status: st, updatedAt: now });
  toast('Order ' + st);
  if (o) { if (st === 'Confirmed') waNotify('order_confirmed', o); else if (otp) { const bu = S.users.find(x => x.id === o.assignedDeliveryBoyId); waNotify('out_for_delivery', o, { otp, boyName: bu?.name || o.boyName || '', boyPhone: bu?.phone || o.boyPhone || '' }); } }
});
A.deliveredSave = id => run(async () => {
  const m = val('dl_m'), o = S.orders.find(x => x.id === id);
  await updateDoc(sdoc('online_orders', id), { status: 'Delivered', collected: m === 'Prepaid' ? 0 : num(val('dl_a')), payMode: m, deliveredAt: Date.now(), deliveredDate: today(), needsFinalize: true, updatedAt: Date.now() });
  closeModal(); toast('Marked delivered'); if (o) waNotify('delivered', o);
});

/* delivery boy: start the trip */
A.dStart = id => run(async () => {
  const o = S.orders.find(x => x.id === id); if (!o) return; const otp = genOtp(), now = Date.now(); let made = true;
  try { await setDoc(sdoc('delivery_otps', id), otpDoc(o, otp, 0, now)); } catch (e) { made = false; console.warn('otp', e.message); }
  await updateDoc(sdoc('online_orders', id), { status: 'Out for Delivery', boyName: S.user.name || '', boyPhone: S.user.phone || '', ...(made ? { otpSentAt: now, otpResends: 0 } : {}), updatedAt: now });
  toast(made ? 'Out for delivery — the OTP was sent to the customer' : 'Out for delivery — tap "Enter OTP & Deliver" → Send OTP', made ? 'ok' : 'info');
  if (made) waNotify('out_for_delivery', o, { otp, boyName: S.user.name || '', boyPhone: S.user.phone || '' });
});
A.dResend = id => run(async () => {
  const o = S.orders.find(x => x.id === id); if (!o) return; const n = num(o.otpResends), now = Date.now();
  if (!o.otpSentAt) {                                                      // nothing sent yet (older order) → first OTP
    const otp = genOtp(); await setDoc(sdoc('delivery_otps', id), otpDoc(o, otp, 0, now));
    await updateDoc(sdoc('online_orders', id), { otpSentAt: now, otpResends: 0, updatedAt: now }); toast('OTP sent to the customer'); return waNotify('out_for_delivery', o, { otp });
  }
  if (n >= OTP_MAX_RESEND) throw new Error('Maximum ' + OTP_MAX_RESEND + ' resends reached for this order — ask the shop');
  const left = OTP_COOLDOWN * 1000 - (now - num(o.otpSentAt)); if (left > 0) throw new Error('Please wait ' + Math.ceil(left / 1000) + ' s before resending');
  const otp = genOtp();
  await updateDoc(sdoc('delivery_otps', id), { otp, sentAt: now, resends: increment(1) });   // the old OTP stops working immediately
  await updateDoc(sdoc('online_orders', id), { otpSentAt: now, otpResends: n + 1, updatedAt: now });
  toast('A fresh OTP was sent to the customer'); waNotify('resend_otp', o, { otp });
});
A.dDone = id => {
  const o = S.orders.find(x => x.id === id); if (!o) return;
  const mode = o.upiPaid ? 'UPI' : o.payMode === 'Prepaid' ? 'Prepaid' : 'Cash', amt = o.payMode === 'Prepaid' ? 0 : num(o.total);
  modal('Deliver — ' + esc(o.no), `<div class="space-y-3"><div class="grid grid-cols-2 gap-3"><div><label class="${LBL}">Amount collected ₹</label><input id="dd_a" type="number" class="${IN}" value="${amt}"></div><div><label class="${LBL}">Payment mode</label><select id="dd_m" class="${IN}">${[['Cash', 'Cash'], ['UPI', 'UPI'], ['Card', 'Card'], ['Prepaid', 'Already paid (₹0)']].map(([v, l]) => `<option value="${v}" ${v === mode ? 'selected' : ''}>${l}</option>`).join('')}</select></div></div>
    <div class="rounded-xl border-2 border-indigo-200 bg-indigo-50 p-3"><label class="${LBL}">🔐 Enter Customer OTP</label><input id="dd_otp" inputmode="numeric" maxlength="6" autocomplete="one-time-code" class="${IN} text-center text-xl tracking-[.4em] font-bold" placeholder="••••••" onkeydown="if(event.key==='Enter')A.dDoneSave('${id}')">
      <div class="flex flex-wrap items-center gap-2 mt-2"><button id="dd_rs" type="button" class="${BG} !py-1.5" onclick="A.dResend('${id}')">…</button><span id="dd_ri" class="text-xs text-slate-500"></span></div>
      <div id="dd_err" class="text-sm text-red-600 font-semibold mt-1"></div></div></div>
    <div class="flex justify-end gap-2 mt-4"><button class="${BG}" onclick="A.closeModal()">Cancel</button><button class="${BGR}" onclick="A.dDoneSave('${id}')">✔ Verify &amp; Complete Delivery</button></div>`);
  const tick = () => {
    const b = $('#dd_rs'); if (!b) return false; const x = S.orders.find(y => y.id === id) || {}, n = num(x.otpResends), left = Math.max(0, OTP_COOLDOWN - Math.floor((Date.now() - num(x.otpSentAt)) / 1000));
    b.disabled = !!x.otpSentAt && (left > 0 || n >= OTP_MAX_RESEND); b.style.opacity = b.disabled ? .5 : 1;
    b.textContent = !x.otpSentAt ? '📨 Send OTP to customer' : n >= OTP_MAX_RESEND ? 'Resend limit reached' : left > 0 ? `🔁 Resend OTP (${left}s)` : '🔁 Resend OTP';
    const i = $('#dd_ri'); if (i) i.textContent = x.otpSentAt ? `Resends used ${n}/${OTP_MAX_RESEND}` : ''; return true;
  };
  tick(); const iv = setInterval(() => { if (!tick()) clearInterval(iv); }, 1000);
  setTimeout(() => { const e = $('#dd_otp'); if (e) e.focus(); }, 80);
};
const DLK = {};
A.dDoneSave = async id => {
  const o = S.orders.find(x => x.id === id); if (!o) return; const otp = val('dd_otp').trim(), err = m => { const e = $('#dd_err'); if (e) e.textContent = m; };
  const L = DLK[id] || (DLK[id] = { fails: 0, until: 0 });
  if (Date.now() < L.until) return err('Too many wrong attempts — wait ' + Math.ceil((L.until - Date.now()) / 1000) + ' s');
  if (!o.otpSentAt) return err('No OTP has been sent for this order yet — tap "Send OTP to customer" first');
  if (!/^\d{6}$/.test(otp)) return err('Enter the 6-digit OTP the customer received');
  const m = val('dd_m'), now = Date.now(); busy(true);
  try {
    await updateDoc(sdoc('online_orders', id), { status: 'Delivered', collected: m === 'Prepaid' ? 0 : num(val('dd_a')), payMode: m, deliveredAt: now, deliveredDate: today(), needsFinalize: true, otpTry: otp, updatedAt: now });
    closeModal(); toast('✅ OTP verified — delivery completed'); waNotify('delivered', o);
  } catch (e) {
    if (e?.code === 'permission-denied') { L.fails++; if (L.fails >= 5) { L.fails = 0; L.until = Date.now() + 60000; err('Too many wrong attempts — locked for 60 seconds'); } else err('❌ OTP does not match. Ask the customer for the latest OTP (the old one stops working after a resend).'); }
    else err(friendly(e));
  } finally { busy(false); }
};
/* UPI QR for cash-on-delivery orders: ONLY this store's UPI ID + the exact order amount */
async function dStoreUpi() { if (WS.upiSid !== SID) { const d = await getDoc(sdoc('store_public', 'settings')); WS.upi = d.exists() ? d.data() : {}; WS.upiSid = SID; } return WS.upi; }
const DQ = { i: 0 };
A.dQrNext = id => { DQ.i++; A.dQr(id); };
A.dQr = id => run(async () => {
  const o = S.orders.find(x => x.id === id); if (!o) return; const u = await dStoreUpi(), list = upiAccounts(u);
  if (!list.length) throw new Error('This store has not added a UPI ID yet — collect cash or ask the shop');
  const n = list.length, acc = list[DQ.i % n], amt = num(o.total), link = acc.id ? payProvider(u).intent(u, acc, amt, 'Order ' + o.no) : '', fixed = u.upiFixedAmt === true;
  modal('📲 Collect online payment — ' + esc(o.no), `<div class="text-center space-y-2"><div class="text-4xl font-extrabold text-emerald-700">${money(amt)}</div>
    ${acc.id ? `<div class="bg-white border-4 border-indigo-200 rounded-2xl p-3 inline-block">${qrImg(link, 240) || '<div class="p-6 text-red-600">QR library not loaded</div>'}</div><div class="text-xs text-slate-500">Pay to: <b>${esc(acc.id)}</b> • ${esc(acc.name)}</div>` : `<img src="${esc(acc.qr)}" class="mx-auto max-w-[240px] rounded-lg border" alt="QR">`}
    ${fixed && acc.id ? '' : `<div class="text-xs text-amber-700">Customer enters ${money(amt)} in the UPI app</div>`}
    ${n > 1 ? `<button class="${BG} !py-1" onclick="A.dQrNext('${id}')">🔁 Payment declined? Try another UPI (${DQ.i % n + 1}/${n})</button>` : ''}
    <div class="text-left border rounded-xl p-3 space-y-2 mt-2"><label class="flex items-center gap-2 font-semibold text-sm"><input id="dq_paid" type="checkbox" class="w-5 h-5"> ✔ Customer's payment succeeded — Mark as Paid (Online)</label><div class="text-[11px] text-slate-500">Confirm only after the customer shows the success screen. The shop sees the update instantly.</div></div>
    <div class="flex justify-end gap-2"><button class="${BG}" onclick="A.closeModal()">Close</button><button class="${BGR}" onclick="A.dQrSave('${id}')">Save</button></div></div>`);
});
A.dQrSave = id => run(async () => {
  if (!chk('dq_paid')) return closeModal();
  const o = S.orders.find(x => x.id === id);
  await updateDoc(sdoc('online_orders', id), { upiPaid: true, upiPaidAt: Date.now(), payMode: 'UPI', payStatus: 'PAID', payConfirmedBy: 'delivery', collected: num(o.total), updatedAt: Date.now() });
  closeModal(); toast('Marked as paid online — now verify the OTP to finish');
});

/* ---------- 9. store-specific WhatsApp (settings, templates, API / click-to-chat, outbox for staff & delivery) ---------- */
const WS = { cfg: null, sec: null, outbox: [], tray: [], upi: null, upiSid: '', busy: new Set() };
const WA_KINDS = [['order_confirmed', '✅ Order Confirmed'], ['out_for_delivery', '🛵 Out for Delivery + OTP'], ['resend_otp', '🔁 Resend OTP'], ['bill_ready', '🧾 Bill / Invoice Ready'], ['delivered', '🎉 Delivery Successful']];
const WA_DEF = {
  order_confirmed: 'Hello {customer_name}, your order {order_id} at {store_name} is confirmed ✅\nAmount: {amount}\nThank you for shopping with us!',
  out_for_delivery: 'Hello {customer_name}, your order {order_id} from {store_name} is out for delivery 🛵\nAmount: {amount}\nDelivery by: {delivery_boy}\nYour delivery OTP is *{otp}* — tell it to the delivery person only when you receive the parcel.',
  resend_otp: 'Hello {customer_name}, your NEW delivery OTP for order {order_id} ({store_name}) is *{otp}*.\nThe earlier OTP no longer works.',
  bill_ready: 'Hello {customer_name}, your bill {order_id} from {store_name} is ready.\nAmount: {amount}\nThank you, visit again 🙏',
  delivered: 'Hello {customer_name}, your order {order_id} from {store_name} was delivered successfully ✅\nAmount: {amount}\nThank you for shopping with us!'
};
const waTpl = (kind, v) => String(WS.cfg?.tpl?.[kind] || WA_DEF[kind] || '').replace(/\{(customer_name|order_id|amount|otp|store_name|delivery_boy)\}/g, (m, k) => v[k] ?? '');
const waCanRead = () => !!S.user && !S.user.isDelivery && (isOwner() || can('canManageOrders') || can('canCreateBill'));

/* encrypt the API secrets before they are stored (AES-GCM, key derived from this store's id + licence; never written to Firestore) */
async function waKey() {
  const enc = new TextEncoder(), base = await crypto.subtle.importKey('raw', enc.encode(SID + '|' + (S.store?.licenseId || '') + '|rakbook-wa-v1'), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name: 'PBKDF2', salt: enc.encode('rakbook-wa-salt:' + SID), iterations: 150000, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}
const b64 = u => btoa(String.fromCharCode(...new Uint8Array(u))), unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
async function waEnc(obj) { const iv = crypto.getRandomValues(new Uint8Array(12)), ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await waKey(), new TextEncoder().encode(JSON.stringify(obj))); return { iv: b64(iv), ct: b64(ct) }; }
async function waDec(x) { return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(x.iv) }, await waKey(), unb64(x.ct)))); }
const waApiReady = () => { const c = WS.cfg; if (!c || c.mode !== 'api' || !WS.sec) return false; return c.provider === 'gateway' ? !!(c.gatewayUrl && (WS.sec.gatewayKey || c.instanceId)) : !!(c.phoneNumberId && WS.sec.accessToken); };
async function waApiSend(c, sec, phone, text) {
  if (c.provider === 'gateway') {
    const r = await fetch(c.gatewayUrl, { method: 'POST', headers: { 'Content-Type': 'application/json', ...(sec.gatewayKey ? { Authorization: 'Bearer ' + sec.gatewayKey } : {}) }, body: JSON.stringify({ instance_id: c.instanceId || undefined, token: sec.gatewayKey || undefined, api_key: sec.gatewayKey || undefined, to: phone, number: phone, phone, message: text, text }) });
    if (!r.ok) throw new Error('Gateway error ' + r.status); return;
  }
  const r = await fetch('https://graph.facebook.com/v20.0/' + encodeURIComponent(c.phoneNumberId) + '/messages', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + sec.accessToken }, body: JSON.stringify({ messaging_product: 'whatsapp', to: phone, type: 'text', text: { body: text } }) });
  const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(j.error?.message || 'WhatsApp API error ' + r.status);
}
/* floating tray: one tap opens https://wa.me/<customer>?text=<ready message> (click-to-chat, zero cost) */
function waTrayDraw() {
  let el = $('#waTray'); if (!WS.tray.length) { if (el) el.remove(); return; }
  if (!el) { el = document.createElement('div'); el.id = 'waTray'; el.className = 'fixed left-3 bottom-3 z-[96] space-y-2 w-80 max-w-[92vw]'; document.body.appendChild(el); }
  el.innerHTML = WS.tray.map((t, i) => `<div class="bg-white border-2 border-emerald-500 rounded-xl shadow-xl p-2 text-sm"><div class="font-semibold">💬 ${esc(t.label)}</div><div class="text-xs text-slate-500 truncate">${esc(t.name || '')} ${esc(t.phone)}</div><div class="flex gap-2 mt-1"><button class="${BGR} !py-1 flex-1" onclick="A.waTraySend(${i})">Send via WhatsApp</button><button class="${BG} !py-1" title="Dismiss" onclick="A.waTrayDrop(${i})">✕</button></div></div>`).join('');
}
A.waTraySend = i => { const t = WS.tray[i]; if (!t) return; window.open(wa(t.phone, t.text), '_blank'); A.waTrayDrop(i); };
A.waTrayDrop = i => { const t = WS.tray.splice(i, 1)[0]; if (t?.qid) deleteDoc(sdoc('wa_outbox', t.qid)).catch(() => { }); waTrayDraw(); };
const waLabel = k => (WA_KINDS.find(x => x[0] === k) || [k, k])[1];

/* every message goes out through THIS store's settings only */
async function waNotify(kind, o, extra = {}) {
  try {
    if (WS.cfg?.on?.[kind] === false) return;
    const phone = o.customer?.phone || o.customerPhone; if (!phone) return;
    const vars = { customer_name: o.customer?.name || o.customerName || 'Customer', order_id: o.no || '', amount: money(o.total), otp: extra.otp || '', store_name: S.settings?.storeName || S.store?.storeName || '', delivery_boy: (extra.boyName ?? o.boyName) ? (extra.boyName ?? o.boyName) + ((extra.boyPhone ?? o.boyPhone) ? ' (' + (extra.boyPhone ?? o.boyPhone) + ')' : '') : 'our delivery partner' };
    if (!waCanRead()) {                                                                // delivery boy: queue it; the shop's dashboard sends it with the shop's own WhatsApp
      await addDoc(scol('wa_outbox'), { kind, phone: waPhone(phone), vars, name: vars.customer_name, orderId: o.id || '', ts: Date.now(), storeId: SID }); return;
    }
    const text = waTpl(kind, vars);
    if (waApiReady()) { try { await waApiSend(WS.cfg, WS.sec, waPhone(phone), text); return; } catch (e) { toast('WhatsApp API: ' + e.message + ' — use the green button to send it by click-to-chat', 'err'); } }
    WS.tray.push({ label: waLabel(kind), phone: waPhone(phone), name: vars.customer_name, text }); waTrayDraw();
  } catch (e) { console.warn('waNotify', e.message); }
}
async function waStoreBill(s, ph, link) {
  const c = WS.cfg; if (!c || c.on?.bill_ready === false) return null;
  const text = waTpl('bill_ready', { customer_name: s.customerName || 'Customer', order_id: s.no, amount: money(s.total), otp: '', store_name: S.settings.storeName }) + (link ? '\n' + link : '');
  if (waApiReady()) { try { await waApiSend(c, WS.sec, waPhone(ph), text); return 'sent'; } catch (e) { toast('WhatsApp API: ' + e.message + ' — opening WhatsApp instead', 'info'); } }
  return { text };
}
function waStoreListen() {
  if (!S.user || S.user.isDelivery || !S.store || !waCanRead()) return;
  dunsubs.push(onSnapshot(sdoc('wa_config', 'main'), async d => {
    WS.cfg = d.exists() ? d.data() : null; WS.sec = null;
    if (WS.cfg?.sec) { try { WS.sec = await waDec(WS.cfg.sec); } catch (e) { console.warn('WhatsApp secrets could not be decrypted', e.message); } }
    const a = document.activeElement; if (S.page === 'wastore' && !$('#modal') && !(a && a.closest && a.closest('#content') && /INPUT|TEXTAREA|SELECT/.test(a.tagName))) renderPage();
  }, e => console.warn('wa_config', e.message)));
  dunsubs.push(onSnapshot(scol('wa_outbox'), snap => {                                  // messages queued by delivery boys
    WS.outbox = snap.docs.map(d => ({ id: d.id, ...d.data() })).sort((a, b) => num(a.ts) - num(b.ts));
    const ids = new Set(WS.outbox.map(x => x.id)); WS.tray = WS.tray.filter(t => !t.qid || ids.has(t.qid));
    WS.outbox.forEach(q => {
      if (WS.busy.has(q.id) || WS.tray.some(t => t.qid === q.id)) return;
      const text = waTpl(q.kind, q.vars || {});
      if (waApiReady() && isOwner()) { WS.busy.add(q.id); waApiSend(WS.cfg, WS.sec, q.phone, text).then(() => deleteDoc(sdoc('wa_outbox', q.id))).catch(e => { WS.busy.delete(q.id); WS.tray.push({ qid: q.id, label: waLabel(q.kind), phone: q.phone, name: q.name, text }); waTrayDraw(); console.warn(e.message); }); }
      else WS.tray.push({ qid: q.id, label: waLabel(q.kind), phone: q.phone, name: q.name, text });
    });
    waTrayDraw();
  }, e => console.warn('wa_outbox', e.message)));
}

PAGES.wastore = () => {
  if (!featOn('whatsapp')) return { html: featLockHTML('whatsapp') };
  const c = WS.cfg || {}, sec = WS.sec || {}, mode = 'manual', prov = c.provider || 'meta', hasSec = !!c.sec;
  const f = (id, l, v, t = 'text', ph = '') => `<div><label class="${LBL}">${l}</label><input id="${id}" type="${t}" class="${IN}" value="${esc(v)}" placeholder="${esc(ph)}" autocomplete="off"></div>`;
  const html = title('💬 WhatsApp Integration', `<button class="${BP}" onclick="A.waStSave()">💾 Save</button>`) +
    card(`<div class="font-semibold mb-1">How should this store send WhatsApp messages?</div><div class="text-xs text-slate-500 mb-3">These settings belong to <b>${esc(S.settings.storeName)}</b> only. Messages for your customers are never sent from another store's number.</div>
      <label class="flex items-start gap-2 border rounded-xl p-3 mb-2 cursor-pointer"><input type="radio" name="wsm" value="manual" ${mode === 'manual' ? 'checked' : ''} onchange="A.waMode()" class="mt-1"><div><b>Click-to-Chat (free)</b><div class="text-xs text-slate-500">A green “Send via WhatsApp” button appears; one tap opens WhatsApp with the message already written (wa.me link).</div></div></label>`, 'mb-4') +
    card(`<div class="grid md:grid-cols-2 gap-3">${f('ws_ph', 'Your store WhatsApp number (with country code, e.g. 919876543210)', c.storePhone || S.settings.whatsapp || '', 'tel')}</div>
      <div id="ws_api" class="hidden"></div>`, 'mb-4') +
    card(`<div class="font-semibold mb-1">Message templates</div><div class="text-xs text-slate-500 mb-3">Placeholders: <code>{customer_name}</code> <code>{order_id}</code> <code>{amount}</code> <code>{otp}</code> <code>{store_name}</code> <code>{delivery_boy}</code></div>
      <div class="space-y-3">${WA_KINDS.map(([k, l]) => `<div class="border rounded-xl p-3"><div class="flex items-center justify-between mb-1"><b class="text-sm">${l}</b><label class="text-xs flex items-center gap-1"><input type="checkbox" id="wsk_${k}" ${c.on?.[k] === false ? '' : 'checked'}> send</label></div><textarea id="wst_${k}" rows="3" class="${IN}">${esc(c.tpl?.[k] || WA_DEF[k])}</textarea><button class="text-xs text-indigo-600 mt-1" onclick="A.waTplReset('${k}')">Reset to default</button></div>`).join('')}</div>`, 'mb-4') +
    card(`<div class="font-semibold mb-1">Waiting to be sent (${WS.outbox.length})</div><div class="text-xs text-slate-500 mb-2">Messages created by delivery boys (OTP, delivered…) arrive here and are sent with <b>your</b> WhatsApp — automatically in API mode, or by one tap in click-to-chat mode.</div>${WS.outbox.length ? WS.outbox.map(q => `<div class="flex items-center justify-between gap-2 border-t py-1 text-sm"><span>${esc(waLabel(q.kind))} • ${esc(q.name || '')} ${esc(q.phone)}</span><span class="text-xs text-slate-400">${fdt(q.ts)}</span></div>`).join('') : '<div class="text-sm text-slate-400">Nothing waiting.</div>'}`);
  return { html };
};
A.waMode = () => {
  const api = document.querySelector('input[name=wsm]:checked')?.value === 'api', prov = val('ws_prov');
  $('#ws_api').classList.toggle('hidden', !api); document.querySelectorAll('.ws-meta').forEach(e => e.classList.toggle('hidden', prov !== 'meta')); document.querySelectorAll('.ws-gw').forEach(e => e.classList.toggle('hidden', prov !== 'gateway'));
};
A.waTplReset = k => { const e = $('#wst_' + k); if (e) e.value = WA_DEF[k]; };
A.waStSave = () => run(async () => {
  if (!isOwner()) throw new Error('Only the store owner can change WhatsApp settings');
  const mode = document.querySelector('input[name=wsm]:checked')?.value === 'api' ? 'api' : 'manual', provider = val('ws_prov') || 'meta', old = WS.sec || {};
  const sec = { accessToken: val('ws_tok').trim() || old.accessToken || '', gatewayKey: val('ws_gkey').trim() || old.gatewayKey || '' };
  const storePhone = val('ws_ph').replace(/\D/g, ''); if (storePhone && storePhone.length < 10) throw new Error('Enter the store WhatsApp number with country code');
  const gatewayUrl = val('ws_gurl').trim(); if (mode === 'api' && provider === 'gateway' && !/^https:\/\//i.test(gatewayUrl)) throw new Error('Gateway URL must start with https://');
  if (mode === 'api' && provider === 'meta' && (!val('ws_pid').trim() || !sec.accessToken)) throw new Error('Phone Number ID and Access Token are required for the Cloud API');
  const tpl = {}, on = {}; WA_KINDS.forEach(([k]) => { const t = val('wst_' + k).trim(); if (t && t !== WA_DEF[k]) tpl[k] = t; on[k] = chk('wsk_' + k); });
  const d = { storeId: SID, mode, provider, storePhone, phoneNumberId: val('ws_pid').trim(), businessAccountId: val('ws_bid').trim(), instanceId: val('ws_gin').trim(), gatewayUrl, tpl, on, sec: (sec.accessToken || sec.gatewayKey) ? await waEnc(sec) : null, updatedAt: Date.now() };
  await setDoc(sdoc('wa_config', 'main'), d); toast('WhatsApp settings saved');
});
A.waStTest = () => run(async () => {
  const ph = val('ws_test').replace(/\D/g, ''); if (ph.length < 10) throw new Error('Enter a mobile number for the test');
  const text = `✅ Test message from ${S.settings.storeName} (Rak Book). WhatsApp integration is working.`;
  if (!waApiReady()) { if (document.querySelector('input[name=wsm]:checked')?.value === 'api') throw new Error('Save your API settings first, then send the test'); window.open(wa(ph, text), '_blank'); return; }
  await waApiSend(WS.cfg, WS.sec, waPhone(ph), text); toast('Test message sent');
});


/* =====================================================================
   UPDATE 8 — delivery person shown to the customer, My Orders with photos, shipping label (QR),
   online order → POS bill (stock moves with the sale), share product with photo + store link
   ===================================================================== */

/* ---------- customer side: order history with photos, delivery person ---------- */
function shMyLine(x) {
  const it = SH.items.find(i => i.id === x.itemId), src = x.photo || it?.photo || '';
  const img = src ? `<img src="${esc(src)}" loading="lazy" alt="" class="w-14 h-14 rounded-lg object-cover border cursor-zoom-in shrink-0" data-i="${esc(x.itemId || '')}" onclick="A.shOrdImg(this.dataset.i,this.src)" onerror="this.style.display='none'">` : '<div class="w-14 h-14 rounded-lg bg-slate-100 flex items-center justify-center text-xl shrink-0">🛍</div>';
  return `<div class="flex items-center gap-2 py-1.5">${img}<div class="min-w-0 flex-1"><div class="font-semibold text-sm leading-tight">${esc(x.name)}</div><div class="text-xs text-slate-500">${esc(x.vlabel || '')}${x.vlabel ? ' • ' : ''}Qty ${x.qty} × ${money(x.price)}</div></div><div class="text-sm font-semibold whitespace-nowrap">${money(num(x.price) * num(x.qty))}</div></div>`;
}
function shBoyCard(o) {
  if (o.type === 'pickup') return '';
  if (!o.boyName && !o.boyPhone) return '<div class="text-xs mt-2 text-slate-500">🛵 Your parcel is out for delivery.</div>';
  return `<div class="mt-2 rounded-lg bg-sky-50 border border-sky-200 p-2 flex items-center justify-between gap-2"><div class="text-sm min-w-0"><div class="text-[11px] text-slate-500">🛵 Your delivery person</div><b class="truncate block">${esc(o.boyName || 'Delivery person')}</b>${o.boyPhone ? `<span class="text-xs text-slate-600">📞 ${esc(o.boyPhone)}</span>` : ''}</div>${o.boyPhone ? `<a class="${BGR} !py-1.5 shrink-0" href="tel:${esc(o.boyPhone)}">📞 Call</a>` : ''}</div>`;
}
function shZoomImgOpen(src) {
  closeZoom(); const z = document.createElement('div'); z.id = 'zoom'; z.onclick = closeZoom;
  z.innerHTML = `<button onclick="event.stopPropagation();A.zoomX()">×</button><img src="${esc(src)}" onclick="event.stopPropagation()">`; document.body.appendChild(z);
}
A.shOrdImg = (itemId, src) => { if (itemId && SH.items.some(i => i.id === itemId) && shPhotos(SH.items.find(i => i.id === itemId)).length) A.shZoom(itemId, 0); else shZoomImgOpen(src); };

/* ---------- share a product WITH its photo + product link + store link ---------- */
A.shShareProd = async (id, n, via) => {
  const i = SH.items.find(x => x.id === id); if (!i) return;
  const ph = shPhotos(i), src = ph[Math.max(0, num(n)) % (ph.length || 1)] || '', store = base() + '?store=' + encodeURIComponent(SID), link = store + '&p=' + encodeURIComponent(id);
  const price = shKeys(i).length ? Math.min(...shKeys(i).map(k => priceOf(i, k))) : num(i.price), mrp = shKeys(i).length ? Math.max(...shKeys(i).map(k => mrpOf(i, k))) : num(i.mrp);
  const text = `🛍 ${i.name}${i.brand ? ' — ' + i.brand : ''}\n💰 ${money(price)}${mrp > price ? ' (MRP ' + money(mrp) + ')' : ''}\n\n👉 View this product:\n${link}\n\n🏬 Visit our store — ${SH.st.storeName}:\n${store}`;
  try {
    if (src && navigator.canShare && navigator.share) {                                   // phone: photo + text go together into WhatsApp / Facebook / any app
      const blob = await (await fetch(src)).blob(), ext = (blob.type.split('/')[1] || 'jpg').replace('jpeg', 'jpg'), file = new File([blob], 'product.' + ext, { type: blob.type || 'image/jpeg' });
      if (navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], text, title: i.name }); return; }
    }
  } catch (e) { if (e && e.name === 'AbortError') return; }                                  // cancelled → stop; any other error → fall back to link share
  if (via === 'fb') window.open('https://www.facebook.com/sharer/sharer.php?u=' + encodeURIComponent(link) + '&quote=' + encodeURIComponent(i.name + ' — ' + money(price)), '_blank');
  else if (via === 'wa' || !navigator.share) window.open('https://wa.me/?text=' + encodeURIComponent(text), '_blank');
  else { try { await navigator.share({ title: i.name, text, url: link }); } catch (e) { } }
  toast('Photo can be attached directly when sharing from a phone — here the product link + store link are shared', 'info');
};

/* ---------- shipping label (QR + barcode) ---------- */
const LBL_SIZES = { '4x6': ['4 × 6 in (100 × 150 mm) — courier label', '100mm 150mm', '94mm'], a6: ['A6 (105 × 148 mm)', 'A6', '98mm'], a5: ['A5 (148 × 210 mm)', 'A5', '140mm'], '80': ['80 mm thermal roll', '', '72mm'] };
function bcSvg(code) {
  try { if (typeof JsBarcode === 'undefined') return ''; const sv = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); JsBarcode(sv, String(code), { format: 'CODE128', width: 2, height: 42, displayValue: true, fontSize: 13, margin: 0, textMargin: 2 }); sv.setAttribute('style', 'max-width:100%;height:auto'); return sv.outerHTML; } catch (e) { return ''; }
}
function shipLabelHTML(o, size) {
  const st = S.settings, W = (LBL_SIZES[size] || LBL_SIZES['4x6'])[2], c = o.customer || {}, pickup = o.type === 'pickup';
  const paid = o.payMode === 'Prepaid' || o.payVerified || o.upiPaid, pay = paid ? 'PREPAID — DO NOT COLLECT' : 'COD — COLLECT ' + money(o.total);
  const qrText = [`Order: ${o.no}`, `Store: ${st.storeName}${st.phone ? ' (' + st.phone + ')' : ''}`, `To: ${c.name || ''}, ${c.phone || ''}`, pickup ? 'Store pickup' : `Addr: ${c.address || ''}`, c.pin ? 'PIN: ' + c.pin : '', paid ? 'PREPAID' : 'COD: ' + num(o.total)].filter(Boolean).join('\n');
  const items = (o.lines || []).slice(0, 8).map(l => `<div style="display:flex;justify-content:space-between;gap:6px"><span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(l.name)}${l.vlabel ? ' (' + esc(l.vlabel) + ')' : ''}</span><b>×${l.qty}</b></div>`).join('') + ((o.lines || []).length > 8 ? `<div>+ ${(o.lines || []).length - 8} more item(s)</div>` : '');
  return `<div class="inv" style="width:${W};font:12px/1.35 Arial,Helvetica,sans-serif;color:#000;border:2px solid #000;padding:3mm;box-sizing:border-box">
    <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:6px;border-bottom:2px solid #000;padding-bottom:2mm"><div><div style="font-size:15px;font-weight:800">${esc(st.storeName)}</div><div style="font-size:10.5px">${esc(st.address || '')}${st.phone ? '<br>Ph: ' + esc(st.phone) : ''}</div></div><div style="text-align:right;font-size:10.5px"><b style="font-size:13px">${esc(o.no)}</b><br>${esc(o.date || '')}</div></div>
    <div style="padding:2mm 0;border-bottom:2px solid #000"><div style="font-size:10px;font-weight:700;letter-spacing:.08em">${pickup ? 'STORE PICKUP FOR' : 'DELIVER TO'}</div><div style="font-size:17px;font-weight:800;line-height:1.2">${esc(c.name || '')}</div><div style="font-size:14px;font-weight:700">📞 ${esc(c.phone || '')}</div>${pickup ? '' : `<div style="font-size:13px;margin-top:1mm;word-break:break-word">${esc(c.address || '')}</div>${c.pin ? `<div style="font-size:18px;font-weight:800;margin-top:1mm">PIN: ${esc(c.pin)}</div>` : ''}`}</div>
    <div style="text-align:center;font-size:15px;font-weight:800;border:2px solid #000;margin:2mm 0;padding:1.5mm">${esc(pay)}</div>
    <div style="font-size:11px;border-bottom:1px dashed #000;padding-bottom:2mm"><div style="font-weight:700;margin-bottom:1mm">CONTENTS (${(o.lines || []).reduce((a, l) => a + num(l.qty), 0)} pcs)</div>${items}</div>
    <div style="display:flex;align-items:center;justify-content:space-between;gap:3mm;padding-top:2mm"><div style="width:30mm;flex-shrink:0">${qrImg(qrText, 112)}</div><div style="flex:1;min-width:0;text-align:center">${bcSvg(o.no)}<div style="font-size:9.5px;margin-top:1mm">Scan QR for order &amp; address details</div></div></div>
    ${o.note ? `<div style="font-size:10.5px;margin-top:1.5mm"><b>Note:</b> ${esc(o.note)}</div>` : ''}</div>`;
}
A.shipLabel = (id, size) => {
  const o = S.orders.find(x => x.id === id); if (!o) return; if (size) LS.set('lblSize', size); size = size || LS.get('lblSize', '4x6');
  modal('🏷 Shipping Label — ' + esc(o.no), `<div class="flex flex-wrap gap-2 items-center mb-3"><select class="border rounded-lg px-2 py-2 text-sm" onchange="A.shipLabel('${id}',this.value)">${Object.entries(LBL_SIZES).map(([k, v]) => `<option value="${k}" ${k === size ? 'selected' : ''}>${v[0]}</option>`).join('')}</select><button class="${BP}" onclick="A.shipPrint('${id}','${size}')">🖨 Print Label</button><button class="${BG}" onclick="A.closeModal()">Close</button></div><div class="text-xs text-slate-500 mb-2">Print it, stick it on the parcel. The QR holds the order no., customer, address, PIN and COD amount; the barcode is the order no.</div><div class="bg-slate-100 p-3 rounded-lg overflow-auto max-h-[62vh]"><div class="bg-white mx-auto shadow" style="width:fit-content;padding:6px">${shipLabelHTML(o, size)}</div></div>`, true);
};
A.shipPrint = (id, size) => { const o = S.orders.find(x => x.id === id); if (!o) return; const sz = (LBL_SIZES[size] || LBL_SIZES['4x6'])[1]; printHTML(shipLabelHTML(o, size), '80', false, `@page{${sz ? 'size:' + sz + ';' : ''}margin:3mm}`); };

/* ---------- online order → POS (seller panel) ---------- */
A.ordBilled = id => { const o = S.orders.find(x => x.id === id); const s = o && S.sales.find(x => x.id === o.saleId); if (s) A.invPreview(s.id); else toast('This order is already billed (stock & accounts updated)', 'info'); };
A.ordToPos = id => run(async () => {
  const o = S.orders.find(x => x.id === id); if (!o) return;
  if (!can('canManageOrders') || !can('canCreateBill')) throw new Error('You need both order and billing permission');
  if (o.finalized || o.saleId) throw new Error('This order is already billed');
  if (S.pos.editId) throw new Error('Finish or stop editing the old bill in POS first');
  if (S.pos.cart.length && !confirm('The bill now open in POS will be replaced by this online order. Continue?')) return;
  const cart = [], miss = [];
  o.lines.forEach(l => { const it = S.items.find(x => x.id === l.itemId); if (!it) return miss.push(l.name); cart.push({ itemId: l.itemId, size: l.size, qty: num(l.qty), name: l.name || it.name, vlabel: l.vlabel || vLabel(it, l.size), price: num(l.price), mrp: num(l.mrp) || mrpOf(it, l.size), dtxt: '', free: 0 }); });
  if (!cart.length) throw new Error('None of these products exist in inventory any more');
  const ph = String(o.customer?.phone || '').trim(); let cust = ph ? S.customers.find(c => c.phone && c.phone === ph) : null;
  if (!cust) { const d = { name: o.customer?.name || 'Online customer', phone: ph, address: o.customer?.address || '', pin: o.customer?.pin || '', gstin: '', due: 0, createdAt: Date.now() }; const cr = await addDoc(scol('customers'), d); cust = { id: cr.id, ...d }; S.customers.push(cust); }
  const paid = o.payMode === 'Prepaid' || o.payVerified || o.upiPaid, tot = num(o.total);
  Object.assign(S.pos, { cart, cust: cust.id, memo: o.no, date: '', billDisc: 0, discType: '₹', exch: 0, tendered: 0, waPhone: ph, linkedOrder: id, payMode: 'Multi', pay: { cash: 0, upi: paid ? tot : 0, card: 0 }, charges: num(o.delivery) ? [{ name: 'Delivery', amt: num(o.delivery) }] : [] });
  closeModal(); A.go('pos');
  toast(miss.length ? 'Loaded — not in inventory: ' + miss.join(', ') : 'Online order loaded in POS — check, take payment and save. Stock reduces when you save.', miss.length ? 'err' : 'ok');
});
const custDueBanner = () => { const c = S.customers.find(x => x.id === S.pos.cust); if (!c) return ''; const d = num(c.due); return `<div class="w-full flex flex-wrap items-center gap-2 rounded-lg px-3 py-1 text-sm ${d > 0 ? 'bg-red-50 border border-red-300 text-red-700' : 'bg-emerald-50 border border-emerald-200 text-emerald-700'}"><span>👤 ${esc(c.name)} — Previous Due (আগের বকেয়া):</span><b>${money(d)}</b>${d > 0 ? `<span class="chip bg-red-600 text-white">Due</span><button class="${BG} !py-0.5" onclick="A.custHist('${c.id}')">View Ledger</button>` : ''}</div>`; };
{ const m0 = posMetaHTML; posMetaHTML = () => m0() + custDueBanner() + (S.pos.linkedOrder ? `<span class="chip bg-sky-100 text-sky-700">🛍 Online order ${esc(S.pos.memo)}</span><button class="${BG} !py-1" title="Detach from the online order" onclick="A.posUnlink()">✕ Cancel</button>` : ''); }

A.posUnlink = () => { S.pos.linkedOrder = ''; A.posClear(); };


/* ===================== UPDATE 9 — parcel hand-over (scan), returns, cash settlement & per-parcel delivery fee ===================== */
const pcsOf = o => sum(o.lines || [], l => l.qty);
/* label text may arrive as "Order: ON261219-AD0RStore: NAMITA STORE (...)" with O/0 mix-ups — compare in a normalised form */
const normScan = t => String(t || '').toUpperCase().replace(/O/g, '0').replace(/[^A-Z0-9\-]/g, '');
const scanOrder = (v, list) => { const n = normScan(v); if (n.length < 5) return null; return (list || S.orders).filter(o => o.no && n.includes(normScan(o.no))).sort((a, b) => String(b.no).length - String(a.no).length)[0] || null; };
const cashDue = o => (o.status === 'Delivered' && o.payMode === 'Cash') ? Math.min(num(o.total), num(o.collected)) : 0;
const boyRate = id => num(S.users.find(u => u.id === id)?.perParcel);
const boyOrders = id => S.orders.filter(o => o.assignedDeliveryBoyId === id && o.type !== 'pickup');
const withBoy = id => boyOrders(id).filter(o => (o.dispatchedAt || o.status === 'Out for Delivery') && ['Confirmed', 'Out for Delivery'].includes(o.status));
const toSettle = id => boyOrders(id).filter(o => !o.settled && (o.status === 'Delivered' || (o.status === 'Failed/Returned' && !o.returnedBack)));
const boyBalance = id => r2(sum(S.settles.filter(x => x.boyId === id), x => x.shortage));

/* ---- delivery boy side: scan "parcel received from shop" + his own tally ---- */
function dScanCard() {
  const o = S.orders, mine = o.filter(x => x.dispatchedAt && !x.settled), del = mine.filter(x => x.status === 'Delivered'), ret = mine.filter(x => x.status === 'Failed/Returned'), out = mine.filter(x => ['Confirmed', 'Out for Delivery'].includes(x.status));
  const cash = sum(del, cashDue), fee = del.length * boyRate(S.user.id);
  return `<div class="bg-white rounded-2xl shadow p-4"><div class="flex justify-between items-center"><b>📦 Parcels (not yet settled)</b><button class="${BP} !py-2" onclick="A.dScan()">📷 Scan parcel</button></div>
  <div class="grid grid-cols-3 gap-2 text-center mt-3 text-sm"><div class="bg-sky-50 rounded-xl p-2"><div class="text-xl font-bold text-sky-700">${out.length}</div><div class="text-xs">With me (${sum(out, pcsOf)} pcs)</div></div><div class="bg-emerald-50 rounded-xl p-2"><div class="text-xl font-bold text-emerald-700">${del.length}</div><div class="text-xs">Delivered (${sum(del, pcsOf)} pcs)</div></div><div class="bg-red-50 rounded-xl p-2"><div class="text-xl font-bold text-red-600">${ret.length}</div><div class="text-xs">To return (${sum(ret, pcsOf)} pcs)</div></div></div>
  <div class="flex justify-between mt-3 text-sm"><span>💵 Cash to hand over to shop</span><b class="text-indigo-700">${money(cash)}</b></div><div class="flex justify-between text-sm"><span>🪙 My fee (${money(boyRate(S.user.id))} × ${del.length})</span><b class="text-emerald-700">${money(fee)}</b></div>
  <div class="text-xs text-slate-500 mt-2">Settle with the shop: hand over the cash and any returned parcels. The shop then marks it complete.</div></div>`;
}
A.dScan = () => {
  modal('📷 Scan parcel label', `<div class="space-y-2"><input id="ds_code" class="${IN} text-lg" placeholder="Scan the label barcode / QR or type the order no" oninput="A.dScanGo(this.value)" onkeydown="if(event.key==='Enter')A.dScanGo(this.value)"><button class="${BP} w-full py-3" onclick="A.camScan('fill:ds_code')">📷 Open camera</button><div id="ds_res" class="text-sm"></div></div>`);
};
const dCnt = () => { const mine = S.orders.filter(x => (x.dispatchedAt || x.boyRcv) && !x.settled), del = mine.filter(x => x.status === 'Delivered'); return { out: mine.filter(x => ['Confirmed', 'Out for Delivery'].includes(x.status)), del, ret: mine.filter(x => x.status === 'Failed/Returned'), cash: sum(del, cashDue) }; };
const dCntHTML = () => { const c = dCnt(); return `<div class="grid grid-cols-4 gap-1 text-center text-[11px]"><div class="bg-sky-50 rounded-lg p-1"><b class="block text-base text-sky-700">${c.out.length}</b>With me</div><div class="bg-emerald-50 rounded-lg p-1"><b class="block text-base text-emerald-700">${c.del.length}</b>Delivered</div><div class="bg-red-50 rounded-lg p-1"><b class="block text-base text-red-600">${c.ret.length}</b>To return</div><div class="bg-indigo-50 rounded-lg p-1"><b class="block text-base text-indigo-700">${money(c.cash)}</b>Cash to hand over</div></div>`; };
const dErr = (msg, extra) => `<div class="rounded-xl border-2 border-red-300 bg-red-50 p-3 space-y-2"><div class="font-semibold text-red-700">${msg}</div>${extra || ''}<button class="${BP} w-full" onclick="A.dScan()">📷 Scan Next Parcel</button></div>`;
A.dScanGo = v => {
  v = String(v || ''); const r = $('#ds_res'); if (!r) return; if (normScan(v).length < 5) { r.innerHTML = ''; return; }
  const o = scanOrder(v);
  if (!o) { r.innerHTML = dErr('No parcel matched this label. It may not be assigned to you — ask the shop to hand it over to you first.'); return; }
  const c = o.customer || {}, paid = o.upiPaid || o.payMode === 'Prepaid' || o.payVerified, live = ['Confirmed', 'Out for Delivery'].includes(o.status), out = o.status === 'Out for Delivery';
  if (!live) { r.innerHTML = dErr(`${esc(o.no)} is already <b>${esc(o.status)}</b>${o.settled ? ' and settled' : ''} — nothing more to do.`, `<button class="${BG} w-full" onclick="A.closeModal();renderDelivery()">Open in Active Orders</button>`); return; }
  const upiNote = o.payMethod === 'upi' && !o.upiPaid ? (o.payVerified ? '<span class="chip bg-emerald-100 text-emerald-700">UPI • verified by shop</span>' : '<span class="chip bg-amber-100 text-amber-700">UPI • shop verification pending</span>') : o.upiPaid ? '<span class="chip bg-emerald-100 text-emerald-700">UPI paid (collected by you)</span>' : '';
  const amt = paid ? 0 : num(o.total), maps = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(c.address || '');
  r.innerHTML = `<div class="rounded-xl border-2 border-emerald-300 bg-emerald-50 p-3 space-y-2">
    <div class="flex justify-between items-center"><b class="text-lg">${esc(o.no)}</b><span class="chip ${stColor(o.status)}">${esc(o.status)}</span></div>
    ${dCntHTML()}
    <div><div class="font-semibold">${esc(c.name)}</div><div class="text-sm text-slate-700">📍 ${esc(c.address)}${c.pin ? ' — PIN <b>' + esc(c.pin) + '</b>' : ''}</div></div>
    <div class="divide-y bg-white rounded-lg border">${(o.lines || []).map(x => `<div class="flex justify-between p-1.5 text-sm"><span>${esc(x.name)} (${esc(x.vlabel || sizeLabel(x.size))})</span><b>× ${x.qty}</b></div>`).join('')}</div>
    <div class="flex flex-wrap items-center justify-between gap-1 text-sm"><span>${pcsOf(o)} pcs ${upiNote}</span><span>Collect: ${paid ? '<b class="text-emerald-700">₹0 (paid)</b>' : '<b class="text-indigo-700 text-lg">' + money(amt) + ' (COD)</b>'}</span></div>
    <div class="grid grid-cols-3 gap-2"><a class="${BG} text-center py-2" href="tel:${esc(c.phone)}">📞 Call</a><a class="${BG} text-center py-2" target="_blank" href="${wa(c.phone, 'Hello ' + (c.name || '') + ', I am your delivery person from ' + S.settings.storeName + ' for order ' + o.no + '.')}">💬 WhatsApp</a><a class="${BG} text-center py-2" target="_blank" href="${maps}">📍 Map</a></div>
    ${o.boyRcv ? '' : `<button class="${BP} w-full py-2" onclick="A.dRcv('${o.id}')">✔ I received this parcel from the shop</button>`}
    ${!out ? `<button class="${BP} w-full py-3" onclick="A.dStart('${o.id}')">🛵 Start / Out for Delivery</button>` : `
    <div class="bg-white rounded-xl border p-3 space-y-2"><div class="font-semibold text-sm">Update delivery</div>
      <select id="dp_act" class="${IN}" onchange="A.dPanelMode()"><option value="delivered">✅ Delivered (OTP verified)</option><option value="resched">🔁 Failed — Reschedule</option><option value="return">↩ Return to origin</option></select>
      <div id="dp_pay" class="space-y-2"><div class="grid grid-cols-2 gap-2"><div><label class="${LBL}">Amount collected ₹</label><input id="dd_a" type="number" class="${IN}" value="${amt}"></div><div><label class="${LBL}">Payment</label><select id="dd_m" class="${IN}"><option value="Cash" ${!paid ? 'selected' : ''}>💵 Cash collected</option><option value="UPI" ${o.upiPaid ? 'selected' : ''}>📲 UPI paid</option><option value="Prepaid" ${paid && !o.upiPaid ? 'selected' : ''}>Already paid (₹0)</option></select></div></div>
        ${!paid ? `<button class="${BG} w-full !py-1.5 !bg-emerald-50 !text-emerald-700 border border-emerald-300" onclick="A.dQr('${o.id}')">📲 Customer wants to pay online — show QR</button>` : ''}
        <div class="rounded-lg border-2 border-indigo-200 bg-indigo-50 p-2"><label class="${LBL}">🔐 Customer OTP</label><input id="dd_otp" inputmode="numeric" maxlength="6" class="${IN} text-center text-xl tracking-[.4em] font-bold" placeholder="••••••"><div class="flex items-center gap-2 mt-1"><button type="button" class="${BG} !py-1" onclick="A.dResend('${o.id}')">Resend OTP</button><span id="dd_err" class="text-sm text-red-600 font-semibold"></span></div></div></div>
      <div><label class="${LBL}">Receiver note / proof (name of receiver, reason…)</label><input id="dp_note" class="${IN}" placeholder="e.g. Received by Ramesh (brother)" autocomplete="off"></div>
      <button class="${BGR} w-full py-3" onclick="A.dPanelSave('${o.id}')">✔ Confirm &amp; Save</button></div>`}
    <button class="${BG} w-full" onclick="A.closeModal();renderDelivery()">Open in Active Orders</button><button class="${BP} w-full" onclick="A.dScan()">📷 Scan Next Parcel</button></div>`;
};
A.dPanelMode = () => { const e = $('#dp_pay'); if (e) e.classList.toggle('hidden', val('dp_act') !== 'delivered'); };
A.dPanelSave = id => run(async () => {
  const o = S.orders.find(x => x.id === id); if (!o) return; const act = val('dp_act'), note = val('dp_note').trim(), now = Date.now();
  const next = () => setTimeout(() => { renderDelivery(); A.dScan(); }, 700);
  if (act === 'delivered') {
    if (note) await updateDoc(sdoc('online_orders', id), { receiverNote: note, updatedAt: now });
    await A.dDoneSave(id); if (!$('#modal')) next(); return;
  }
  if (act === 'resched') { await updateDoc(sdoc('online_orders', id), { deliveryNote: 'Reschedule: ' + (note || 'customer not available'), receiverNote: note, rescheduled: true, updatedAt: now }); toast('Saved — marked for re-delivery'); next(); return; }
  await updateDoc(sdoc('online_orders', id), { status: 'Failed/Returned', deliveryNote: 'Return to origin: ' + (note || 'not delivered'), receiverNote: note, updatedAt: now }); toast('Marked — return to origin'); next();
});
A.dRcv = id => run(async () => { await updateDoc(sdoc('online_orders', id), { boyRcv: true, boyRcvAt: Date.now(), updatedAt: Date.now() }); toast('Parcel marked as received'); setTimeout(() => { const e = $('#ds_code'); if (e) A.dScanGo(e.value || (S.orders.find(x => x.id === id) || {}).no); }, 400); });

/* ---- shop side: Dispatch & Settlement panel on the Delivery Boys page ---- */
function dispPanel() {
  const bs = S.users.filter(u => u.role === 'Delivery Boy');
  return card(`<div class="font-bold mb-1">🚚 Dispatch &amp; Settlement</div><div class="text-xs text-slate-500 mb-3">Hand parcels to a boy (scan the label) → he delivers → settle: collect cash, take back returns, pay his per-parcel fee.</div>
  <div class="scroll-x"><table class="tbl"><thead><tr><th>Delivery boy</th><th>Fee / parcel</th><th>With boy</th><th>Delivered (unsettled)</th><th>Returned (unsettled)</th><th>Cash to receive</th><th>Fee payable</th><th>Balance owed by boy</th><th></th></tr></thead><tbody>${bs.map(u => {
    const w = withBoy(u.id), t = toSettle(u.id), d = t.filter(o => o.status === 'Delivered'), r = t.filter(o => o.status === 'Failed/Returned'), bal = boyBalance(u.id);
    return `<tr><td><b>${esc(u.name)}</b></td><td>${money(u.perParcel)}</td><td>${w.length} <span class="text-xs text-slate-500">(${sum(w, pcsOf)} pcs)</span></td><td>${d.length} <span class="text-xs text-slate-500">(${sum(d, pcsOf)} pcs)</span></td><td>${r.length} <span class="text-xs text-slate-500">(${sum(r, pcsOf)} pcs)</span></td><td class="font-semibold">${money(sum(d, cashDue))}</td><td>${money(d.length * num(u.perParcel))}</td><td class="${bal > 0 ? 'text-red-600 font-semibold' : ''}">${money(bal)}</td>
    <td class="whitespace-nowrap"><button class="${BP} !py-1" onclick="A.hoOpen('${u.id}')">📦 Hand over</button> <button class="${BGR} !py-1" onclick="A.stOpen('${u.id}')">💰 Settle</button> <button class="${BG} !py-1" onclick="A.stHist('${u.id}')">🕘</button></td></tr>`;
  }).join('') || '<tr><td colspan="9" class="text-center py-6 text-slate-400">No delivery boys yet</td></tr>'}</tbody></table></div>`);
}
{ const _pd = PAGES.delivery; PAGES.delivery = () => { const r = _pd(); return { ...r, html: r.html + (can('canManageOrders') ? dispPanel() : '') }; }; }

/* ---- hand-over (shop gives parcels to a boy) ---- */
A.hoOpen = bid => {
  if (!can('canManageOrders')) return toast('No permission', 'err');
  const cand = S.orders.filter(o => o.type !== 'pickup' && ['Confirmed', 'Pending'].includes(o.status) && !o.dispatchedAt && (!o.assignedDeliveryBoyId || o.assignedDeliveryBoyId === bid) && !o.outsourced);
  modal('📦 Hand over parcels to ' + esc(boyName(bid)), `<div class="space-y-2"><div class="flex gap-2"><input id="ho_code" class="${IN} flex-1" placeholder="Scan label barcode / QR or type order no" oninput="A.hoScan(this.value)" onkeydown="if(event.key==='Enter')A.hoScan(this.value)"><button class="${BP}" onclick="A.camScan('fill:ho_code')">📷</button></div>
  <div class="text-xs text-slate-500">Confirmed / Pending delivery orders appear here. Scan each parcel label (or type the order no / tick it) as you hand it over.</div>
  <div class="max-h-72 overflow-auto divide-y border rounded-xl">${cand.map(o => `<label class="flex items-center gap-2 p-2 text-sm"><input type="checkbox" class="w-5 h-5" id="ho_c_${o.id}" onchange="A.hoSum()" data-p="${pcsOf(o)}" data-c="${o.payMode === 'Prepaid' || o.upiPaid || o.payVerified ? 0 : num(o.total)}"><div class="flex-1"><b>${esc(o.no)}</b> ${esc(o.customer?.name)}${o.status === 'Pending' ? ' <span class="chip bg-amber-100 text-amber-700">Pending → will be confirmed</span>' : ''}<div class="text-xs text-slate-500">${esc(o.customer?.address || '')} ${o.customer?.pin ? '• ' + esc(o.customer.pin) : ''}</div></div><div class="text-right text-xs">${pcsOf(o)} pcs<br><b>${o.payMode === 'Prepaid' || o.upiPaid || o.payVerified ? 'Prepaid' : money(o.total)}</b></div></label>`).join('') || '<div class="p-6 text-center text-slate-400">No confirmed orders waiting for dispatch</div>'}</div>
  <div id="ho_sum" class="rounded-xl bg-indigo-50 p-3 text-sm font-semibold"></div></div>
  <div class="flex justify-end gap-2 mt-4"><button class="${BG}" onclick="A.closeModal()">Cancel</button><button class="${BP}" onclick="A.hoSave('${bid}')">✔ Confirm hand-over</button></div>`, true);
  A.hoSum();
};
A.hoSum = () => { const cs = [...document.querySelectorAll('[id^="ho_c_"]')].filter(e => e.checked), e = $('#ho_sum'); if (e) e.textContent = `${cs.length} parcel(s) • ${cs.reduce((a, c) => a + num(c.dataset.p), 0)} pcs • Cash to be collected by boy: ${money(cs.reduce((a, c) => a + num(c.dataset.c), 0))}`; };
A.hoScan = v => {
  const o = scanOrder(v); if (!o) return; const e = $('#ho_code'); const c = document.getElementById('ho_c_' + o.id);
  if (e) e.value = '';
  if (!c) return toast(o.no + ' cannot be handed over: ' + (o.dispatchedAt ? 'already handed to ' + (o.boyName || 'a delivery boy') : o.status === 'Delivered' ? 'already delivered' : 'status is ' + o.status), 'err');
  c.checked = true; A.hoSum(); toast('✔ ' + o.no + ' added', 'ok'); if (e) e.focus();
};
A.hoSave = bid => run(async () => {
  const ids = [...document.querySelectorAll('[id^="ho_c_"]')].filter(e => e.checked).map(e => e.id.slice(5)); if (!ids.length) throw new Error('Select at least one parcel');
  const bu = S.users.find(u => u.id === bid), b = writeBatch(db), now = Date.now();
  ids.forEach(id => b.update(sdoc('online_orders', id), { status: 'Confirmed', assignedDeliveryBoyId: bid, boyName: bu?.name || '', boyPhone: bu?.phone || '', dispatchedAt: now, dispatchedBy: S.user.name || '', dispatchDate: today(), boyRcv: true, boyRcvAt: now, outsourced: false, updatedAt: now }));
  await b.commit(); closeModal(); toast(ids.length + ' parcel(s) handed over to ' + (bu?.name || '') + ' — now in his “With me” list'); setTimeout(() => { if (!$('#modal')) renderPage(); }, 500);
});

/* ---- settlement (shop receives cash + returns, pays the fee) ---- */
const ST = { bid: '' };
A.stOpen = bid => {
  if (!can('canManageOrders')) return toast('No permission', 'err');
  ST.bid = bid; const t = toSettle(bid), w = withBoy(bid), u = S.users.find(x => x.id === bid) || {};
  const row = o => `<label class="flex items-center gap-2 p-2 text-sm"><input type="checkbox" class="w-5 h-5" id="st_c_${o.id}" ${o.status === 'Delivered' ? 'checked' : ''} onchange="A.stSum()" data-k="${o.status === 'Delivered' ? 'D' : 'R'}" data-p="${pcsOf(o)}" data-c="${cashDue(o)}" data-l="${o.dispatchedAt ? 0 : 1}"><div class="flex-1"><b>${esc(o.no)}</b> ${esc(o.customer?.name)}<div class="text-xs text-slate-500">${o.status === 'Delivered' ? 'Delivered ' + esc(o.deliveredDate || '') + ' • ' + esc(o.payMode) : 'Returned parcel — tick when the goods are back in the shop'}</div></div><div class="text-right text-xs">${pcsOf(o)} pcs<br><b>${o.status === 'Delivered' ? money(cashDue(o)) : '—'}</b></div></label>`;
  modal('💰 Settle with ' + esc(u.name), `<div class="space-y-3"><div class="max-h-56 overflow-auto divide-y border rounded-xl">${t.map(row).join('') || '<div class="p-6 text-center text-slate-400">Nothing to settle — no delivered or returned parcel is waiting for this boy</div>'}</div>
  ${w.length ? `<div class="text-xs bg-amber-50 border border-amber-200 rounded-xl p-2">⏳ Still with the boy (not settled): ${w.map(o => esc(o.no)).join(', ')}</div>` : ''}
  <div class="grid grid-cols-2 gap-3"><div><label class="${LBL}">Fee per delivered parcel ₹</label><input id="st_rate" type="number" class="${IN}" value="${num(u.perParcel)}" oninput="A.stSum()"></div><div><label class="${LBL}">Return fee per returned parcel ₹</label><input id="st_rf" type="number" class="${IN}" value="0" oninput="A.stSum()"></div>
  <div class="col-span-2"><label class="${LBL}">Fee paid by</label><select id="st_fm" class="${IN}" onchange="A.stSum()"><option value="Cash">Cash (from the drawer)</option><option value="Expense">Shop expense (UPI / bank — not from the drawer)</option><option value="Deduct">Deduct from COD cash the boy brings</option></select></div>
  <div><label class="${LBL}">Cash received from boy ₹</label><input id="st_recv" type="number" class="${IN}" oninput="A.stSum(1)"></div><div><label class="${LBL}">Boy's old balance</label><div class="${IN} bg-slate-50">${money(boyBalance(bid))}</div></div></div>
  <div id="st_sum" class="rounded-xl bg-indigo-50 p-3 text-sm space-y-1"></div></div>
  <div class="flex flex-wrap justify-end gap-2 mt-4"><button class="${BG}" onclick="A.closeModal()">Cancel</button><button class="${BGR}" onclick="A.stSave()">✔ Complete settlement</button></div>`, true);
  A.stSum();
};
function stCalc() {
  const cs = [...document.querySelectorAll('[id^="st_c_"]')].filter(e => e.checked), d = cs.filter(e => e.dataset.k === 'D'), r = cs.filter(e => e.dataset.k === 'R');
  const exp = d.reduce((a, c) => a + num(c.dataset.c), 0), rate = num(val('st_rate')), rf = num(val('st_rf')), feeD = d.length * rate, feeR = r.length * rf, fee = feeD + feeR, mode = val('st_fm') || 'Cash';
  const give = Math.max(0, exp - (mode === 'Deduct' ? fee : 0)), legacy = d.filter(c => c.dataset.l === '1').reduce((a, c) => a + num(c.dataset.c), 0);
  return { d, r, exp, rate, rf, feeD, feeR, fee, mode, give, legacy, pcsD: d.reduce((a, c) => a + num(c.dataset.p), 0), pcsR: r.reduce((a, c) => a + num(c.dataset.p), 0) };
}
A.stSum = manual => {
  const c = stCalc(), rv = $('#st_recv'); if (rv && !manual) rv.value = c.give; const recv = num(val('st_recv')), sh = r2(c.give - recv), old = boyBalance(ST.bid), e = $('#st_sum'); if (!e) return;
  const L = (a, b, x = '') => `<div class="flex justify-between gap-2 ${x}"><span>${a}</span><b>${b}</b></div>`;
  e.innerHTML = L('Delivered', `${c.d.length} parcel(s) • ${c.pcsD} pcs`) + L('Returned back', `${c.r.length} parcel(s) • ${c.pcsR} pcs`) + L('Delivery fee payable', `${c.d.length} × ${money(c.rate)} = ${money(c.feeD)}`) + (c.feeR ? L('Return fee', `${c.r.length} × ${money(c.rf)} = ${money(c.feeR)}`) : '') + L('Total payable to boy', money(c.fee), 'border-t pt-1 text-emerald-700')
    + L('Cash the boy should give', money(c.give) + (c.mode === 'Deduct' ? ' <span class="text-xs font-normal">(COD ' + money(c.exp) + ' − fee)</span>' : '')) + L('Cash received', money(recv)) + L(sh > 0 ? 'Short (boy owes)' : sh < 0 ? 'Extra (reduces old balance)' : 'Balanced', money(Math.abs(sh)), sh > 0 ? 'text-red-600' : 'text-emerald-700')
    + L('Fee adjustment', c.mode === 'Cash' ? 'Paid in cash now' : c.mode === 'Expense' ? 'Booked as shop expense' : 'Kept by boy from COD') + L('Boy\'s old → new balance', `${money(old)} → ${money(r2(old + sh))}`, 'border-t pt-1');
};
A.stSave = () => run(async () => {
  if (!can('canManageOrders')) throw new Error('No permission'); const c = stCalc(), bid = ST.bid, u = S.users.find(x => x.id === bid) || {};
  if (!c.d.length && !c.r.length) throw new Error('Select at least one parcel'); if (c.fee > 0 && !can('canManageExpenses')) throw new Error('You need the expense permission to book the delivery fee');
  const recv = num(val('st_recv')); if (recv < 0) throw new Error('Invalid cash amount'); const sh = r2(c.give - recv);
  if (!confirm(`Complete settlement with ${u.name}?\n\nDelivered: ${c.d.length} • Returned back: ${c.r.length}\nFee payable: ${money(c.fee)} (${c.mode === 'Cash' ? 'cash' : c.mode === 'Expense' ? 'shop expense' : 'deducted from COD'})\nCash expected: ${money(c.give)} • received: ${money(recv)}\n${sh > 0 ? 'Boy will owe: ' + money(sh) : sh < 0 ? 'Extra received: ' + money(-sh) : 'Balanced'}`)) return;
  const b = writeBatch(db), now = Date.now(), sref = doc(scol('delivery_settlements')), ids = [...c.d, ...c.r].map(e => e.id.slice(5)), dateK = today();
  ids.forEach(id => { const isD = c.d.some(e => e.id === 'st_c_' + id); b.update(sdoc('online_orders', id), isD ? { settled: true, settleId: sref.id, settledAt: now, updatedAt: now } : { settled: true, returnedBack: true, settleId: sref.id, settledAt: now, updatedAt: now }); });
  b.set(sref, { boyId: bid, boyName: u.name || '', date: dateK, ts: now, orderIds: ids, orderNos: ids.map(id => S.orders.find(o => o.id === id)?.no || ''), delivered: c.d.length, piecesDelivered: c.pcsD, returned: c.r.length, piecesReturned: c.pcsR, expected: c.give, codTotal: c.exp, received: recv, cashBook: recv - c.legacy, shortage: sh, rate: c.rate, returnRate: c.rf, fee: c.fee, feeMode: c.mode, by: S.user.name || '' });
  if (c.fee > 0) b.set(doc(scol('expenses')), { title: `Delivery fee — ${u.name || ''} (${c.d.length} delivered × ${money(c.rate)}${c.r.length && c.rf ? ' + ' + c.r.length + ' returns × ' + money(c.rf) : ''})`, amount: c.fee, mode: c.mode === 'Cash' ? 'Cash' : c.mode === 'Expense' ? 'UPI' : 'Adjusted', category: 'Transport', date: dateK, ts: now, by: S.user.name || '', deliverySettle: sref.id });
  await b.commit(); closeModal(); toast('✅ Settlement complete — cash book updated'); setTimeout(() => { if (!$('#modal')) renderPage(); }, 500);
});
A.stHist = bid => {
  const l = S.settles.filter(x => x.boyId === bid).sort((a, b) => b.ts - a.ts);
  modal('🕘 Settlements — ' + esc(boyName(bid)), `<div class="scroll-x"><table class="tbl"><thead><tr><th>Date</th><th>Delivered</th><th>Returned</th><th>Expected</th><th>Received</th><th>Short</th><th>Fee</th></tr></thead><tbody>${l.map(x => `<tr><td>${esc(x.date)}</td><td>${x.delivered} (${x.piecesDelivered} pcs)</td><td>${x.returned} (${x.piecesReturned} pcs)</td><td>${money(x.expected)}</td><td>${money(x.received)}</td><td class="${x.shortage > 0 ? 'text-red-600' : ''}">${money(x.shortage)}</td><td>${money(x.fee)}</td></tr>`).join('') || '<tr><td colspan="7" class="text-center py-6 text-slate-400">No settlements yet</td></tr>'}</tbody></table></div><div class="mt-2 text-sm">Balance owed by boy: <b>${money(boyBalance(bid))}</b></div>`, true);
};


/* ---- return pickup: product photos + order details are shown to a delivery boy ONLY when the shop sends him a return pickup ---- */
const rpPhoto = x => { const p = lineImg(x) || ''; return /^https?:\/\//i.test(p) || (/^data:image\//.test(p) && p.length < 60000) ? p : ''; };
A.rpOpen = id => {
  if (!can('canManageOrders')) return toast('No permission', 'err');
  const r = S.retReqs.find(x => x.id === id); if (!r) return;
  modal('🛵 Send return pickup — ' + esc(r.orderNo), `<div class="space-y-3"><div class="text-sm text-slate-600">The delivery boy will see the customer's details, address and the <b>product photos</b> of this order — only for this pickup.</div><div><label class="${LBL}">Delivery boy</label><select id="rp_b" class="${IN}">${boys().map(b => `<option value="${b.id}" ${b.id === r.pickupBoyId ? 'selected' : ''}>${esc(b.name)}</option>`).join('')}</select></div></div><div class="flex justify-end gap-2 mt-4"><button class="${BG}" onclick="A.closeModal()">Cancel</button><button class="${BP}" onclick="A.rpSend('${id}')">Send to delivery boy</button></div>`);
};
A.rpSend = id => run(async () => {
  const r = S.retReqs.find(x => x.id === id), bid = val('rp_b'), bu = S.users.find(u => u.id === bid); if (!r || !bu) throw new Error('Select a delivery boy');
  const o = S.orders.find(x => String(x.no).toLowerCase() === String(r.orderNo).toLowerCase()), c = o?.customer || { name: r.name, phone: r.phone, address: '', pin: '' };
  const lines = (o?.lines || []).slice(0, 8).map(l => ({ name: l.name, vlabel: l.vlabel || '', qty: l.qty, photo: rpPhoto(l) }));
  await updateDoc(sdoc('return_requests', id), { pickupBoyId: bid, pickupBoyName: bu.name, pickupStatus: 'Assigned', pickupSentAt: Date.now(), pickup: { orderNo: r.orderNo, customer: { name: c.name || '', phone: c.phone || '', address: c.address || '', pin: c.pin || '' }, lines, items: r.items || '', reason: r.reason || '' }, updatedAt: Date.now() });
  closeModal(); toast('Pickup sent to ' + bu.name);
});
function dRetCard() {
  const l = (S.retReqs || []).filter(r => r.pickupBoyId === S.user.id && r.pickupStatus === 'Assigned'); if (!l.length) return '';
  return `<div class="bg-white rounded-2xl shadow p-4 border-2 border-red-200"><b>↩ Return pickups (${l.length})</b>${l.map(r => { const p = r.pickup || {}, c = p.customer || {}; return `<div class="mt-3 border rounded-xl p-3 space-y-2"><div class="flex justify-between"><b>${esc(p.orderNo)}</b><span class="chip bg-red-100 text-red-700">Return</span></div>
    <div class="font-semibold">${esc(c.name)}</div><div class="text-sm">📞 <a class="text-indigo-700" href="tel:${esc(c.phone)}">${esc(c.phone)}</a></div><div class="text-sm text-slate-700">📍 ${esc(c.address)}${c.pin ? ' — PIN ' + esc(c.pin) : ''}</div>
    <div class="divide-y bg-slate-50 rounded-lg border">${(p.lines || []).map(x => `<div class="flex items-center gap-2 p-1.5">${x.photo ? `<img src="${esc(x.photo)}" data-zoom="1" class="w-14 h-14 rounded object-cover cursor-zoom-in">` : ''}<div class="text-sm flex-1">${esc(x.name)} ${x.vlabel ? '(' + esc(x.vlabel) + ')' : ''}</div><b>× ${x.qty}</b></div>`).join('') || `<div class="p-2 text-sm">${esc(p.items)}</div>`}</div>
    ${p.items ? `<div class="text-xs text-slate-600">Return: ${esc(p.items)} — ${esc(p.reason)}</div>` : ''}
    <div class="grid grid-cols-2 gap-2"><a class="${BG} text-center py-2" target="_blank" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(c.address || '')}">📍 Map</a><button class="${BGR} py-2" onclick="A.rpDone('${r.id}','Picked up')">✔ Picked up</button></div><button class="${BR} w-full py-2" onclick="A.rpDone('${r.id}','Not available')">Customer not available</button></div>`; }).join('')}</div>`;
}
A.rpDone = (id, st) => run(async () => { await updateDoc(sdoc('return_requests', id), { pickupStatus: st, pickupDoneAt: Date.now(), updatedAt: Date.now() }); toast('Marked: ' + st); });

A.peInact = () => { PE.showInactive = !PE.showInactive; peRender(); peGridRefresh(); };
A.itemActive = (id, on) => run(async () => {
  if (!can('canCreateEditStock')) throw new Error('No permission'); const it = S.items.find(x => x.id === id); if (!it) return;
  const d = { active: !!on, status: on ? 'active' : 'inactive', updatedAt: Date.now() }; await updateDoc(sdoc('items', id), d); await syncMirror(id, { ...it, ...d }); toast(on ? 'Product is now Active' : 'Product is now Inactive');
});
A.invSel = (id, on) => { S.inv.sel = S.inv.sel || {}; if (on) S.inv.sel[id] = 1; else delete S.inv.sel[id]; };
A.invSelAll = on => { S.inv.sel = {}; if (on) invList().forEach(i => S.inv.sel[i.id] = 1); document.querySelectorAll('.inv-sel').forEach(c => c.checked = !!on); };
A.invBulk = on => run(async () => {
  if (!can('canCreateEditStock')) throw new Error('No permission'); const ids = Object.keys(S.inv.sel || {}); if (!ids.length) throw new Error('Tick the products first');
  if (!confirm((on ? 'Activate ' : 'Deactivate ') + ids.length + ' product(s)?')) return; const d = { active: !!on, status: on ? 'active' : 'inactive', updatedAt: Date.now() };
  for (let k = 0; k < ids.length; k += 400) { const b = writeBatch(db); ids.slice(k, k + 400).forEach(id => b.update(sdoc('items', id), d)); await b.commit(); }
  for (const id of ids) { const it = S.items.find(x => x.id === id); if (it) await syncMirror(id, { ...it, ...d }); }
  S.inv.sel = {}; toast(ids.length + ' product(s) updated');
});


/* ===================== INVENTORY: summary cards • customizable columns • Active/Inactive ===================== */
const minOf = i => num(i.minStock) || num(S.settings.lowStock);
const invAgg = l => { let q = 0, cv = 0, sv = 0, fb = 0; l.forEach(i => { if (i.noStock) return; Object.keys(i.sizeStock || {}).forEach(k => { const n = num(i.sizeStock[k]); if (n <= 0) return; q += n; cv += n * num(costOf(i, k)); let sp = num(priceOf(i, k)); if (!sp) { sp = num(mrpOf(i, k)); fb++; } sv += n * sp; }); }); return { q, cv: r2(cv), sv: r2(sv), fb }; };
const itemVals = i => { const a = invAgg([i]); return a; };
function invSumHTML() {
  const l = invList(), a = invAgg(l), cost = can('canViewCostPrice'), card1 = (t, v, c, sub = '') => `<div class="rounded-2xl border-2 ${c} p-3"><div class="text-xs font-semibold text-slate-600">${t}</div><div class="text-2xl font-extrabold mt-0.5">${v}</div>${sub ? `<div class="text-[11px] text-slate-500">${sub}</div>` : ''}</div>`;
  const f = [S.inv.st === 'active' ? 'Active' : S.inv.st === 'inactive' ? 'Inactive' : 'All products', S.inv.cat ? 'Category: ' + S.inv.cat : '', S.inv.q ? 'Search: “' + S.inv.q + '”' : ''].filter(Boolean).join(' • ');
  return `<div class="grid grid-cols-2 xl:grid-cols-4 gap-3 mb-2">${card1('📦 Total Stock Qty', a.q + ' pcs', 'border-indigo-200 bg-indigo-50 text-indigo-800', l.length + ' product(s)')}${cost ? card1('💰 Total Stock Value (Cost)', money(a.cv), 'border-amber-200 bg-amber-50 text-amber-800', 'Σ qty × purchase rate') : ''}${card1('🏷 Expected Sale Value', money(a.sv), 'border-emerald-200 bg-emerald-50 text-emerald-800', 'Σ qty × selling rate')}${cost ? card1('📈 Expected Gross Margin', money(a.sv - a.cv), a.sv - a.cv < 0 ? 'border-red-200 bg-red-50 text-red-700' : 'border-teal-200 bg-teal-50 text-teal-800', 'Sale value − stock value') : ''}</div><div class="text-xs text-slate-500 mb-3">Showing: <b>${esc(f)}</b>${a.fb ? ` • ℹ ${a.fb} size/variant line(s) have no selling rate — MRP was used there` : ''}</div>`;
}
function invDefs() {
  const cost = () => can('canViewCostPrice'), mk = (k, label, td, x = {}) => ({ k, label, td, ...x });
  return [
    mk('sel', '<input type="checkbox" title="Select all" onchange="A.invSelAll(this.checked)">', (i) => `<td><input type="checkbox" class="inv-sel" ${S.inv.sel && S.inv.sel[i.id] ? 'checked' : ''} onchange="A.invSel('${i.id}',this.checked)"></td>`, { always: true }),
    mk('sno', 'S.No.', (i, n) => `<td class="text-slate-500">${n + 1}</td>`),
    mk('img', 'Image', i => { const np = (i.photos || []).length; return `<td>${i.photo ? `<div class="relative w-12"><img src="${esc(i.photo)}" data-zoom="1" class="w-12 h-12 rounded-lg object-cover cursor-zoom-in">${np > 1 ? `<span class="absolute -bottom-1 -right-1 bg-indigo-600 text-white text-[10px] rounded-full px-1.5">${np}</span>` : ''}</div>` : '<div class="w-12 h-12 rounded-lg bg-slate-100 flex items-center justify-center">👕</div>'}</td>`; }),
    mk('item', 'Item / Description', i => `<td class="min-w-[160px]"><div class="font-semibold">${esc(i.name)}</div><div class="text-xs text-slate-500">${esc(i.brand || '')} ${i.color ? '• ' + esc(i.color) : ''}${i.desc ? '<br>' + esc(String(i.desc).slice(0, 60)) : ''}</div></td>`),
    mk('bar', 'Barcode / SKU', i => `<td class="whitespace-nowrap"><b>${esc(i.sku)}</b>${variantsOf(i).length ? `<div class="text-xs text-slate-500">${variantsOf(i).length} variant(s)</div>` : ''}</td>`),
    mk('cat', 'Category', i => `<td class="whitespace-nowrap">${esc(i.category)}</td>`),
    mk('var', 'Stock by size / variant', i => { const vs = variantsOf(i); return `<td><div class="flex flex-wrap gap-1">${SIZES.filter(s => num(i.sizeStock?.[s]) || (s === 'M' && !vs.length)).map(s => `<span class="chip ${num(i.sizeStock?.[s]) <= 0 ? 'bg-red-50 text-red-600' : 'bg-slate-100'}">${s === 'FREE' ? 'FS' : s}: ${num(i.sizeStock?.[s])}</span>`).join('')}${vs.map(v => `<span class="chip ${num(i.sizeStock?.[v.id]) <= 0 ? 'bg-red-50 text-red-600' : 'bg-violet-50 text-violet-700'}" title="Barcode ${esc(v.barcode)}">${esc(v.label)}: ${num(i.sizeStock?.[v.id])}</span>`).join('')}</div></td>`; }),
    mk('qty', 'Qty (pcs)', i => { const q = stockOf(i), low = q > 0 && q <= minOf(i); return `<td class="whitespace-nowrap"><b>${q} pcs</b>${q <= 0 ? ' <span class="chip bg-red-100 text-red-700">Out of Stock</span>' : low ? ' <span class="chip bg-orange-100 text-orange-700">Low Stock</span>' : ''}</td>`; }),
    mk('min', 'Min / Low Stock', i => `<td>${minOf(i)}</td>`),
    mk('mrp', 'MRP', i => `<td>${money(i.mrp)}</td>`),
    mk('pur', 'Purchase Rate', i => `<td>${money(i.cost)}${i.wholesale ? `<div class="text-xs text-slate-400">WS ${money(i.wholesale)}</div>` : ''}</td>`, { ok: cost }),
    mk('sell', 'Selling Rate', i => `<td class="font-semibold">${priceSpan(i)}</td>`),
    mk('stockval', 'Stock Value (Cost)', i => `<td title="qty × purchase rate">${money(itemVals(i).cv)}</td>`, { ok: cost }),
    mk('saleval', 'Sale Value (Selling)', i => { const v = itemVals(i); return `<td title="qty × selling rate${v.fb ? ' (MRP used where no selling rate)' : ''}">${money(v.sv)}${v.fb ? '<span class="text-orange-500">*</span>' : ''}</td>`; }),
    mk('gst', 'Tax / GST %', i => `<td>${num(i.gst)}%</td>`),
    mk('online', 'Online', i => `<td>${i.showOnline && mirrored(i) ? '✅' : i.showOnline ? '⏸' : '—'}</td>`),
    mk('status', 'Status', i => `<td class="whitespace-nowrap"><span class="chip ${isActive(i) ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-200 text-slate-600'}">${isActive(i) ? 'Active' : 'Inactive'}</span></td>`),
    mk('act', 'Actions', i => `<td class="whitespace-nowrap"><button class="${BG}" title="Print barcode labels" onclick="A.labelForm('${i.id}')">🏷</button>
    ${can('canCreateEditStock') ? `<button class="${BG}" title="${isActive(i) ? 'Make inactive' : 'Make active'}" onclick="A.itemActive('${i.id}',${isActive(i) ? 'false' : 'true'})">${isActive(i) ? '🟢' : '⚪'}</button> <button class="${BG}" onclick="A.adjForm('${i.id}')">±</button> <button class="${BG}" onclick="A.itemForm('${i.id}')">✏️</button>` : ''}
    ${can('canDeleteRecords') ? `<button class="${BR}" onclick="A.itemDel('${i.id}')">🗑</button>` : ''}</td>`, { always: true })
  ];
}
function invHeadHTML() { return `<tr>${colsVisible(IVIEW, invDefs()).map(d => `<th class="${d.thc || ''}">${d.label}</th>`).join('')}</tr>`; }
function invRows(list) {
  const cols = colsVisible(IVIEW, invDefs());
  if (!list.length) return `<tr><td colspan="${cols.length}" class="text-center text-slate-400 py-8">No products found</td></tr>`;
  return list.map((i, n) => `<tr class="${isActive(i) ? '' : 'opacity-60 bg-slate-50'}">${cols.map(d => d.td(i, n)).join('')}</tr>`).join('');
}
{
  const _inv = PAGES.inventory;
  PAGES.inventory = () => {
    colsEnsure(); const r = _inv(), st = S.inv.st || 'all';
    r.html = r.html.replace('<div class="flex flex-wrap gap-2 mb-3"><input id="invQ"', '<div id="invSum">' + invSumHTML() + '</div><div class="flex flex-wrap gap-2 mb-3"><input id="invQ"')
      .replace(/<div class="scroll-x"><table class="tbl"><thead>[\s\S]*?<\/table><\/div>/, `<div class="flex flex-wrap items-center gap-2 mb-2"><select class="${IN} md:w-44" onchange="A.invSt(this.value)"><option value="all" ${st === 'all' ? 'selected' : ''}>All products</option><option value="active" ${st === 'active' ? 'selected' : ''}>Active only</option><option value="inactive" ${st === 'inactive' ? 'selected' : ''}>Inactive only</option></select><button class="${BG}" onclick="A.invCols()">⚙ Customize Columns</button>${can('canCreateEditStock') ? `<button class="${BG}" onclick="A.invBulk(true)">🟢 Activate selected</button><button class="${BG}" onclick="A.invBulk(false)">⚪ Deactivate selected</button>` : ''}</div><div class="relative">${S.inv.colOpen ? colPanel('inv') : ''}<div class="scroll-x"><table id="invTbl" class="tbl"><thead id="invHead">${invHeadHTML()}</thead><tbody id="invBody">${invRows(invList())}</tbody></table></div></div>`);
    const x = r.after; r.after = () => { x && x(); afterTbl('#invTbl', IVIEW.fixed); }; return r;
  };
  const pp = PAGES.purchase; PAGES.purchase = () => { colsEnsure(); return pp(); };
}


/* ===================== PAYMENT HISTORY (customer + supplier): edit • delete • delete by date ===================== */
let PAYCTX = null;
const payBack = () => { const c = PAYCTX; PAYCTX = null; if (c) setTimeout(() => { if (!$('#modal')) (c.t === 'due' ? A.custHist : A.supPayHist)(c.id); }, 700); };
{
  const pe0 = A.payEdit, ps0 = A.paySave, pd0 = A.payDel;
  A.payEdit = (t, id) => { PAYCTX = null; pe0(t, id); };
  A.payEditH = (t, id, pid) => { pe0(t, id); PAYCTX = { t, id: pid }; };
  A.paySave = (t, id) => { ps0(t, id); payBack(); };
  A.payDel = (t, id) => { PAYCTX = null; return pd0(t, id); };
  A.payDelH = (t, id, pid) => { PAYCTX = null; pd0(t, id); setTimeout(() => { if (!S[PAYK[t].list].some(p => p.id === id)) (t === 'due' ? A.custHist : A.supPayHist)(pid); }, 900); };
}
A.payDelDate = (t, pid) => {
  if (!isOwner()) return toast('Only the shop owner can delete payments', 'err'); const K = PAYK[t], nm = (S[K.party].find(x => x.id === pid) || {}).name || '';
  modal('🗓 Delete payments by date — ' + esc(nm), `<div class="space-y-3"><div><label class="${LBL}">Date</label><input id="pdd_d" type="date" class="${IN}" value="${today()}" onchange="A.payDelDatePrev('${t}','${pid}')"></div><div id="pdd_info" class="rounded-xl bg-slate-50 border p-3 text-sm"></div></div><div class="flex justify-end gap-2 mt-4"><button class="${BG}" onclick="A.closeModal()">Cancel</button><button class="${BR}" onclick="A.payDelDateGo('${t}','${pid}')">🗑 Delete all payments of this date</button></div>`);
  A.payDelDatePrev(t, pid);
};
A.payDelDatePrev = (t, pid) => { const K = PAYK[t], l = S[K.list].filter(p => p[K.ref] === pid && p.date === val('pdd_d')), e = $('#pdd_info'); if (e) e.innerHTML = l.length ? `<b>${l.length}</b> payment(s) totalling <b>${money(sum(l, p => p.amount))}</b> will be deleted and added back to the ${t === 'due' ? 'customer due' : 'supplier balance'}.` : 'No payment on this date.'; };
A.payDelDateGo = (t, pid) => run(async () => {
  if (!isOwner()) throw new Error('Only the shop owner can delete payments'); const K = PAYK[t], d = val('pdd_d'), l = S[K.list].filter(p => p[K.ref] === pid && p.date === d);
  if (!l.length) throw new Error('No payment on this date'); const tot = r2(sum(l, p => p.amount)); if (!confirm(`Delete ${l.length} payment(s) of ${d} (${money(tot)})?\nThe balance will be recalculated.`)) return;
  for (let k = 0; k < l.length; k += 400) { const b = writeBatch(db); l.slice(k, k + 400).forEach(p => b.delete(sdoc(K.col, p.id))); if (k + 400 >= l.length && S[K.party].some(x => x.id === pid)) b.update(sdoc(K.party, pid), { [K.bal]: increment(tot) }); await b.commit(); }
  closeModal(); toast(l.length + ' payment(s) deleted'); setTimeout(() => (t === 'due' ? A.custHist : A.supPayHist)(pid), 500);
});
A.supPayHist = sid => {
  const s = S.suppliers.find(x => x.id === sid); if (!s) return; PAYCTX = null;
  const l = S.supPays.filter(p => p.supplierId === sid).sort((a, b) => String(b.date).localeCompare(String(a.date)) || b.ts - a.ts);
  modal('🕘 Payment history — ' + esc(s.name), `<div class="flex flex-wrap items-center justify-between gap-2 mb-2"><div class="text-sm">We owe: <b class="${num(s.balance) > 0 ? 'text-red-600' : 'text-emerald-700'}">${money(s.balance)}</b> • Total paid: <b>${money(sum(l, p => p.amount))}</b></div><div class="flex gap-2"><button class="${BP} !py-1" onclick="A.supPayForm('${sid}')">+ Payment</button>${isOwner() ? `<button class="${BR} !py-1" onclick="A.payDelDate('sup','${sid}')">🗓 Delete by date</button>` : ''}</div></div>
  <div class="scroll-x"><table class="tbl"><thead><tr><th>Date</th><th>Mode</th><th>Reference</th><th>Amount</th><th></th></tr></thead><tbody>${l.map(p => `<tr><td>${esc(p.date)}</td><td>${esc(p.mode)}</td><td>${esc(p.ref || '')}</td><td class="font-semibold">${money(p.amount)}</td><td class="whitespace-nowrap">${isOwner() ? `<button class="${BG} !py-0.5" onclick="A.payEditH('sup','${p.id}','${sid}')">✏️</button> <button class="${BR} !py-0.5" onclick="A.payDelH('sup','${p.id}','${sid}')">🗑</button>` : ''}</td></tr>`).join('') || '<tr><td colspan="5" class="text-center py-4 text-slate-400">No payments yet</td></tr>'}</tbody></table></div>`, true);
};

/* ===================== PURCHASE HISTORY (date filter • edit • delete) ===================== */
const PH = { from: '', to: '', sup: '', q: '' };
const phList = () => { const q = PH.q.trim().toLowerCase(); return S.purchases.filter(p => (!PH.from || p.date >= PH.from) && (!PH.to || p.date <= PH.to) && (!PH.sup || p.supplierId === PH.sup) && (!q || [p.supplierName, p.billNo, p.note, ...(p.lines || []).map(x => x.name)].join(' ').toLowerCase().includes(q))).sort((a, b) => String(b.date).localeCompare(String(a.date)) || b.ts - a.ts); };
function phRows() {
  const l = phList(), cost = can('canViewCostPrice'); if (!l.length) return '<tr><td colspan="9" class="text-center py-6 text-slate-400">No purchases found</td></tr>';
  return `<tr class="bg-emerald-50 font-bold"><td colspan="3">${l.length} bill(s)</td><td>${sum(l, p => sum(p.lines, x => num(x.qty) + num(x.free)))} pcs</td><td>${money(sum(l, p => p.total))}</td><td>${money(sum(l, p => p.paid))}</td><td class="text-red-600">${money(sum(l, p => num(p.total) - num(p.paid)))}</td><td colspan="2"></td></tr>` +
    l.slice(0, 300).map(p => `<tr><td class="whitespace-nowrap">${esc(p.date)}</td><td>${esc(p.supplierName)}</td><td>${esc(p.billNo)}</td><td class="text-xs">${cost ? p.lines.map(x => `${esc(x.name)} ${esc(lineLbl(x, itemOf(x)))}×${x.qty}${num(x.free) ? '+' + x.free : ''}`).join(', ') : sum(p.lines, x => num(x.qty) + num(x.free)) + ' pcs'}</td><td class="font-semibold">${money(p.total)}</td><td>${money(p.paid)} <span class="text-xs text-slate-400">${esc(p.payMode)}</span></td><td class="${num(p.total) - num(p.paid) > 0 ? 'text-red-600' : ''}">${money(num(p.total) - num(p.paid))}</td><td class="whitespace-nowrap"><button class="${BG}" title="Print barcode labels" onclick="A.closeModal();A.peBcOf('${p.id}')">🏷</button> ${isOwner() ? `<button class="${BG}" title="Edit bill" onclick="A.phEdit('${p.id}')">✏️</button> <button class="${BR}" title="Delete bill" onclick="A.phDel('${p.id}')">🗑</button>` : ''}</td><td></td></tr>`).join('');
}
A.purHist = () => {
  modal('📜 Purchase History', `<div class="flex flex-wrap items-end gap-2 mb-3"><div><label class="${LBL}">From</label><input type="date" class="${IN} !py-1" value="${PH.from}" onchange="A.phF('from',this.value)"></div><div><label class="${LBL}">To</label><input type="date" class="${IN} !py-1" value="${PH.to}" onchange="A.phF('to',this.value)"></div><div><label class="${LBL}">Supplier</label><select class="${IN} !py-1" onchange="A.phF('sup',this.value)"><option value="">All suppliers</option>${S.suppliers.map(x => `<option value="${x.id}" ${PH.sup === x.id ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}</select></div><div class="flex-1 min-w-[140px]"><label class="${LBL}">Search</label><input class="${IN} !py-1" placeholder="Bill no / product" value="${esc(PH.q)}" oninput="A.phF('q',this.value)"></div><button class="${BG} !py-1" onclick="A.phRange('today')">Today</button><button class="${BG} !py-1" onclick="A.phRange('month')">This month</button><button class="${BG} !py-1" onclick="A.phRange('all')">All</button></div>
  <div class="scroll-x"><table class="tbl text-xs"><thead><tr><th>Date</th><th>Supplier</th><th>Bill no</th><th>Items</th><th>Total</th><th>Paid</th><th>Due</th><th></th><th></th></tr></thead><tbody id="phBody">${phRows()}</tbody></table></div><div class="text-xs text-slate-500 mt-2">Editing or deleting a bill recalculates inventory stock and the supplier balance; the cash book follows the bill's paid amount automatically.</div>`, true);
};
A.phF = (k, v) => { PH[k] = v; const e = $('#phBody'); if (e) e.innerHTML = phRows(); };
A.phRange = r => { const t = today(); if (r === 'today') { PH.from = PH.to = t; } else if (r === 'month') { PH.from = t.slice(0, 8) + '01'; PH.to = t; } else { PH.from = PH.to = ''; } A.purHist(); };
A.phEdit = id => { A.closeModal(); A.peEdit(id); };
A.phDel = id => { PH.back = true; A.peDel(id); setTimeout(() => { if (PH.back && !$('#modal')) A.purHist(); PH.back = false; }, 1000); };
A.peRecent = () => A.purHist();


/* =====================================================================
   UPDATE 10 — payment-history date filters • searchable pickers • barcode qty • collapsible online orders
               • thermal print parity • Print-UPI-QR switch
   (Purchase Entry "Customize Columns" was already present: ⚙ button → A.peCols → colPanel('pur'), saved per store in
    localStorage "rak_purchase_cols_<storeId>" — show/hide, drag or ▲▼ reorder, Reset, Fixed columns.)
   ===================================================================== */

/* ---------- 7 + 8. thermal print CSS, print-ready wait, UPI-QR switch ---------- */
{
  const st = document.createElement('style');
  st.textContent = `
  .rcpt{font-variant-numeric:tabular-nums;font-feature-settings:"tnum" 1;box-sizing:content-box;max-width:100%;overflow:visible}
  .rcpt>div{overflow:visible}
  .rcpt .qr svg,.rcpt .qr img,.rcpt .qr canvas{display:block;width:100%;height:auto;image-rendering:pixelated}
  .qrTg .qsw{display:inline-block;width:34px;height:18px;border-radius:999px;position:relative;vertical-align:middle;transition:background .15s}
  .qrTg .qsw:after{content:"";position:absolute;top:2px;left:2px;width:14px;height:14px;border-radius:50%;background:#fff;transition:left .15s;box-shadow:0 1px 2px rgba(0,0,0,.3)}
  .qrTg.on .qsw{background:#059669}.qrTg.on .qsw:after{left:18px}.qrTg.off .qsw{background:#94a3b8}
  .spx-list{background:#fff;border:1px solid #cbd5e1;border-radius:12px;box-shadow:0 10px 30px rgba(0,0,0,.18);overflow-y:auto}
  .spx-row{padding:8px 12px;border-bottom:1px solid #f1f5f9;cursor:pointer;display:flex;justify-content:space-between;gap:8px;align-items:center;font-size:14px}
  .spx-row:hover,.spx-row.hi{background:#e0e7ff}
  @media print{
    html,body{height:auto!important;overflow:visible!important}
    #printArea{overflow:visible!important}
    #printArea .rcpt{box-sizing:border-box;margin:0 auto!important;padding:10px!important;overflow:visible!important}
    #printArea .rcpt>div{overflow:visible!important}
    #printArea .rcpt .qr{width:26mm;margin:2mm auto}
  }`;
  document.head.appendChild(st);
}
/* wait until every QR / barcode <img>, <canvas> or <svg> inside the print document has really rendered, then fonts, then two frames */
function waitPrintReady(doc, win, maxMs = 4000) {
  win = win || window; const t0 = Date.now();
  const isQr = im => !!((im.closest && im.closest('.qr')) || /qr/i.test(im.alt || ''));
  const canvasOk = c => {
    if (!(c.width > 0 && c.height > 0)) return false;
    try { const x = c.getContext('2d'); if (!x) return true; const d = x.getImageData(0, 0, c.width, c.height).data; for (let i = 3; i < d.length; i += 4) if (d[i]) return true; return false; } catch (e) { return true; }
  };
  const toImgs = root => [...root.querySelectorAll('canvas')].forEach(c => {          // a <canvas> may print blank → swap it for a PNG <img>
    try { const im = doc.createElement('img'); im.alt = 'QR'; im.className = c.className; im.style.cssText = (c.getAttribute('style') || '') + ';display:block;image-rendering:pixelated'; im.src = c.toDataURL('image/png'); c.replaceWith(im); } catch (e) { }
  });
  const imgOk = im => {
    if (!(im.complete === true)) return false;
    if (im.naturalWidth > 0) { if (!im.__dec) { im.__dec = 1; try { (im.decode ? im.decode() : Promise.resolve()).then(() => { im.__ok = 1; }, () => { im.__ok = 1; }); } catch (e) { im.__ok = 1; } } return !!im.__ok; }
    return !isQr(im);                                                                // a QR image must really have a width; other broken images are just skipped
  };
  return new Promise(res => {
    let done = false; const fin = () => { if (!done) { done = true; res(); } };
    const settle = root => {
      [...root.querySelectorAll('img')].forEach(im => { if (im.complete && !im.naturalWidth) im.style.display = 'none'; });   // never print a broken-image icon
      try { Promise.resolve(doc.fonts && doc.fonts.ready).catch(() => { }).then(() => { try { win.requestAnimationFrame(() => win.requestAnimationFrame(() => setTimeout(fin, 150))); } catch (e) { } setTimeout(fin, 700); }); } catch (e) { setTimeout(fin, 300); }
    };
    const check = () => {
      const root = doc.getElementById('printArea') || doc.body, late = Date.now() - t0 > maxMs;
      const cv = [...root.querySelectorAll('canvas')], cvOk = cv.every(canvasOk);
      if (cv.length && (cvOk || late)) toImgs(root);
      const ok = cvOk && [...root.querySelectorAll('img')].every(imgOk) && [...root.querySelectorAll('.qr')].every(q => q.querySelector('svg,img,canvas'));
      if (ok || late) return settle(root);
      setTimeout(check, 60);
    };
    check();
  });
}
const QRK = () => 'rak_print_qr_' + (SID || 'x');
const qrOn = () => LS.get(QRK(), true) !== false;
const qrSwitchHTML = () => { const on = qrOn(); return `<button type="button" role="switch" aria-checked="${on}" class="qrTg ${on ? 'on' : 'off'} inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm font-semibold ${on ? 'bg-emerald-50 border-emerald-300 text-emerald-800' : 'bg-slate-100 border-slate-300 text-slate-600'}" onclick="A.qrToggle()">🔳 Print UPI QR: ${on ? 'ON' : 'OFF'} <span class="qsw"></span></button>`; };
A.qrToggle = () => {
  LS.set(QRK(), !qrOn());
  document.querySelectorAll('.qrTg').forEach(b => { b.outerHTML = qrSwitchHTML(); });
  const ip = $('#ipPrevBox'); if (ip && IPV.id) { const s = getSale(IPV.id); if (s) ip.innerHTML = invoiceHTML(s, val('ip_f') || paperSize()); }
  const pp = $('#psPrevBox'); if (pp) pp.innerHTML = invoiceHTML(demoSale(), paperSize());
  toast('UPI QR on invoices: ' + (qrOn() ? 'ON' : 'OFF'), 'info');
};

/* ---------- 9 + 4. searchable click-to-select pickers (name / phone / due) ---------- */
const SPK = {};
const spMatch = (it, q) => {
  q = String(q || '').trim().toLowerCase().replace(/,/g, ''); if (!q) return true;
  const d = num(it.due), hay = [it.name, it.phone, d ? String(d) : '', d ? String(Math.round(d)) : '', d ? money(d).replace(/,/g, '') : ''].join(' ').toLowerCase();
  return q.split(/\s+/).every(w => hay.includes(w));
};
const spCur = key => { const c = SPK[key]; if (!c) return ''; const v = c.value(), it = v ? c.items().find(x => x.id === v) : null; return it ? it.name : (c.none || ''); };
function spBox(key, cfg) {
  SPK[key] = { ...cfg, shown: [], hi: -1 };
  return `<div class="relative ${cfg.cls || ''}"><input id="spx_${key}" class="${IN} !py-1.5" autocomplete="off" placeholder="${esc(cfg.ph || 'Search name or phone…')}" value="${esc(spCur(key))}" onfocus="A.spOpen('${key}')" oninput="A.spType('${key}',this.value)" onkeydown="A.spKey(event,'${key}')" onblur="A.spBlur('${key}')"><div id="spl_${key}" class="spx-list hidden"></div></div>`;
}
function spRender(key, q) {
  const c = SPK[key], l = $('#spl_' + key); if (!c || !l) return;
  const rows = []; if (c.none && (!String(q || '').trim() || c.none.toLowerCase().includes(String(q).trim().toLowerCase()))) rows.push({ id: '', name: c.none, phone: '', _none: true });
  c.items().filter(it => spMatch(it, q)).slice(0, 60).forEach(it => rows.push(it));
  c.shown = rows; c.hi = rows.length ? 0 : -1;
  l.innerHTML = rows.length ? rows.map((it, i) => `<div class="spx-row ${i === 0 ? 'hi' : ''}" onmousedown="event.preventDefault();A.spPick('${key}',${i})"><span class="min-w-0"><b>${esc(it.name)}</b>${it.phone ? ` <span class="text-xs text-slate-500">${esc(it.phone)}</span>` : ''}</span><span class="text-xs shrink-0">${it._none ? '' : (c.sub ? c.sub(it) : '')}</span></div>`).join('') : '<div class="p-3 text-sm text-slate-400">No match — try another name / phone / amount</div>';
}
function spShow(key) {
  const i = $('#spx_' + key), l = $('#spl_' + key); if (!i || !l) return;
  const r = i.getBoundingClientRect(), below = window.innerHeight - r.bottom - 10, up = below < 170 && r.top > below;
  Object.assign(l.style, { position: 'fixed', left: r.left + 'px', width: Math.max(r.width, 220) + 'px', zIndex: 80, maxHeight: Math.max(120, Math.min(300, (up ? r.top : below) - 8)) + 'px', top: up ? '' : (r.bottom + 2) + 'px', bottom: up ? (window.innerHeight - r.top + 2) + 'px' : '' });
  l.classList.remove('hidden');
}
const spHideAll = () => document.querySelectorAll('.spx-list').forEach(l => l.classList.add('hidden'));
A.spOpen = key => { const i = $('#spx_' + key); if (!i) return; try { i.select(); } catch (e) { } spRender(key, ''); spShow(key); };
A.spType = (key, v) => { spRender(key, v); spShow(key); };
A.spPick = (key, idx) => {
  const c = SPK[key], it = c && c.shown[idx]; if (!c || !it) return;
  const l = $('#spl_' + key); if (l) l.classList.add('hidden');
  const i = $('#spx_' + key); if (i) { i.value = it._none ? (c.none || '') : it.name; i.blur(); }
  c.onPick(it.id);
};
A.spBlur = key => setTimeout(() => { const l = $('#spl_' + key); if (l) l.classList.add('hidden'); const i = $('#spx_' + key); if (i && document.activeElement !== i) i.value = spCur(key); }, 150);
A.spKey = (e, key) => {
  const c = SPK[key], l = $('#spl_' + key); if (!c || !l) return;
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
    e.preventDefault(); if (l.classList.contains('hidden')) { spRender(key, e.target.value === spCur(key) ? '' : e.target.value); spShow(key); return; }
    if (!c.shown.length) return; c.hi = e.key === 'ArrowDown' ? Math.min(c.shown.length - 1, c.hi + 1) : Math.max(0, c.hi - 1);
    [...l.querySelectorAll('.spx-row')].forEach((r, i) => { r.classList.toggle('hi', i === c.hi); if (i === c.hi) r.scrollIntoView({ block: 'nearest' }); });
  } else if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); if (!l.classList.contains('hidden') && c.hi >= 0) A.spPick(key, c.hi); }
  else if (e.key === 'Escape') { l.classList.add('hidden'); e.target.value = spCur(key); e.target.blur(); }
};
document.addEventListener('scroll', e => { const t = e.target; if (t && t.closest && t.closest('.spx-list')) return; spHideAll(); }, true);
window.addEventListener('resize', spHideAll);
const spSupSub = s => num(s.due) ? `<span class="text-red-600 font-semibold">we owe ${money(s.due)}</span>` : '';
const spCustSub = c => num(c.due) ? `<span class="text-red-600 font-semibold">due ${money(c.due)}</span>` : '';
const spSuppliers = () => [...S.suppliers].sort((a, b) => String(a.name).localeCompare(String(b.name))).map(s => ({ id: s.id, name: s.name || '', phone: s.phone || '', due: s.balance }));
const spCustomers = () => [...S.customers].sort((a, b) => String(a.name).localeCompare(String(b.name))).map(c => ({ id: c.id, name: c.name || '', phone: c.phone || '', due: c.due }));
/* POS Billing → Customer */
const posCustPicker = () => spBox('poscust', { none: 'CASH (Walk-in)', ph: 'Search customer — name or phone', cls: 'mb-1.5', items: spCustomers, value: () => S.pos.cust, sub: spCustSub, onPick: id => A.posSet('cust', id) });
/* Purchase Entry → Supplier */
const peSupPicker = () => spBox('pesup', { ph: '— Select supplier — (type name or phone)', cls: 'mb-1.5', items: spSuppliers, value: () => PE.supplier, sub: spSupSub, onPick: id => { PE.supplier = id; } });
/* Dashboard → Supplier Payment / Customer Payment Receive */
const qkPicker = kind => {
  const sup = kind === 'sup';
  return `<input type="hidden" id="qk_s" value=""><div class="text-xs text-slate-500 mb-1">Type a name, phone number or due amount — then click the party</div>` +
    spBox('qk', { ph: sup ? 'Search supplier — name, phone or balance' : 'Search customer — name, phone or due', items: () => sup ? spSuppliers() : spCustomers().filter(c => num(c.due) > 0), value: () => val('qk_s'), sub: sup ? spSupSub : spCustSub, onPick: id => { const h = $('#qk_s'); if (h) h.value = id; setTimeout(() => { const b = $('#qkGoBtn'); if (b) b.focus(); }, 30); } });
};

/* ---------- 1 + 2. payment history with From / To date filter ---------- */
const PHD = {};
const phdF = (t, id) => PHD[t + '|' + id] || (PHD[t + '|' + id] = { from: '', to: '' });
const phdOk = (d, f) => { let lo = f.from, hi = f.to; if (lo && hi && lo > hi) [lo, hi] = [hi, lo]; d = String(d || ''); return (!lo || d >= lo) && (!hi || d <= hi); };
const phdBar = (t, id) => { const f = phdF(t, id), I = `${IN} !py-1`; return `<div class="flex flex-wrap items-end gap-2 mb-2 p-2 rounded-xl bg-slate-50 border"><div><label class="${LBL}">From date</label><input id="phd_from" type="date" class="${I}" value="${esc(f.from)}" oninput="A.phdSet('${t}','${id}','from',this.value)" onchange="A.phdSet('${t}','${id}','from',this.value)"></div><div><label class="${LBL}">To date</label><input id="phd_to" type="date" class="${I}" value="${esc(f.to)}" oninput="A.phdSet('${t}','${id}','to',this.value)" onchange="A.phdSet('${t}','${id}','to',this.value)"></div><button class="${BG} !py-1" onclick="A.phdRange('${t}','${id}','today')">Today</button><button class="${BG} !py-1" onclick="A.phdRange('${t}','${id}','month')">This month</button><button class="${BG} !py-1" onclick="A.phdRange('${t}','${id}','all')">All</button></div>`; };
const phdLbl = f => f.from || f.to ? `${f.from || '…'} → ${f.to || '…'}` : 'All dates';
const supPayList = id => { const f = phdF('sup', id); return S.supPays.filter(p => p.supplierId === id && phdOk(p.date || dkey(p.ts), f)).sort((a, b) => String(b.date).localeCompare(String(a.date)) || b.ts - a.ts); };
const supPaySumHTML = id => { const l = supPayList(id), all = S.supPays.filter(p => p.supplierId === id), f = phdF('sup', id); return `<div class="grid grid-cols-3 gap-2 text-center text-xs"><div class="rounded-lg bg-slate-50 border py-1.5"><div class="text-slate-500">Payments (${esc(phdLbl(f))})</div><b class="text-base">${l.length}</b></div><div class="rounded-lg bg-emerald-50 border border-emerald-200 py-1.5"><div class="text-slate-500">Paid in this range</div><b class="text-base text-emerald-700">${money(sum(l, p => p.amount))}</b></div><div class="rounded-lg bg-sky-50 border border-sky-200 py-1.5"><div class="text-slate-500">Paid — all time</div><b class="text-base text-sky-700">${money(sum(all, p => p.amount))}</b></div></div>`; };
const supPayRowsHTML = id => { const l = supPayList(id); return l.map(p => `<tr><td>${esc(p.date)}</td><td>${esc(p.mode)}</td><td>${esc(p.ref || '')}</td><td class="font-semibold">${money(p.amount)}</td><td class="whitespace-nowrap">${isOwner() ? `<button class="${BG} !py-0.5" onclick="A.payEditH('sup','${p.id}','${id}')">✏️</button> <button class="${BR} !py-0.5" onclick="A.payDelH('sup','${p.id}','${id}')">🗑</button>` : ''}</td></tr>`).join('') || `<tr><td colspan="5" class="text-center py-4 text-slate-400">${phdF('sup', id).from || phdF('sup', id).to ? 'No payments in this date range' : 'No payments yet'}</td></tr>`; };
A.supPayHist = sid => {
  const s = S.suppliers.find(x => x.id === sid); if (!s) return; PAYCTX = null;
  modal('🕘 Payment history — ' + esc(s.name), `<div class="flex flex-wrap items-center justify-between gap-2 mb-2"><div class="text-sm">We owe: <b class="${num(s.balance) > 0 ? 'text-red-600' : 'text-emerald-700'}">${money(s.balance)}</b></div><div class="flex gap-2"><button class="${BP} !py-1" onclick="A.supPayForm('${sid}')">+ Payment</button>${isOwner() ? `<button class="${BR} !py-1" onclick="A.payDelDate('sup','${sid}')">🗓 Delete by date</button>` : ''}</div></div>${phdBar('sup', sid)}<div id="sph_sum" class="mb-2">${supPaySumHTML(sid)}</div>
  <div class="scroll-x"><table class="tbl"><thead><tr><th>Date</th><th>Mode</th><th>Reference</th><th>Amount</th><th></th></tr></thead><tbody id="sph_body">${supPayRowsHTML(sid)}</tbody></table></div>`, true);
};
const custHistEntries = id => {
  const f = phdF('due', id);
  return [...S.sales.filter(s => s.customerId === id).map(s => ({ ts: s.ts, d: s.date || dkey(s.ts), t: 'Bill ' + s.no + ' (' + money(s.total) + ')', due: num(s.payments?.due), paid: 0 })), ...S.duePays.filter(p => p.customerId === id).map(p => ({ ts: p.ts, id: p.id, date: p.date, d: p.date || dkey(p.ts), t: 'Payment received (' + p.mode + ')', due: 0, paid: p.amount }))].filter(x => phdOk(x.d, f)).sort((a, b) => b.ts - a.ts);
};
const custHistSumHTML = id => { const e = custHistEntries(id), pays = e.filter(x => x.id), f = phdF('due', id); return `<div class="grid grid-cols-3 gap-2 text-center text-xs"><div class="rounded-lg bg-slate-50 border py-1.5"><div class="text-slate-500">Entries (${esc(phdLbl(f))})</div><b class="text-base">${e.length}</b></div><div class="rounded-lg bg-red-50 border border-red-200 py-1.5"><div class="text-slate-500">Due added (bills)</div><b class="text-base text-red-600">${money(sum(e, x => x.due))}</b></div><div class="rounded-lg bg-emerald-50 border border-emerald-200 py-1.5"><div class="text-slate-500">Received (${pays.length} payment${pays.length === 1 ? '' : 's'})</div><b class="text-base text-emerald-700">${money(sum(pays, x => x.paid))}</b></div></div>`; };
const custHistRowsHTML = id => custHistEntries(id).map(x => `<tr><td>${x.date ? esc(x.date) : fdt(x.ts)}</td><td>${esc(x.t)}</td><td class="text-red-600">${x.due ? money(x.due) : ''}</td><td class="text-emerald-600">${x.paid ? money(x.paid) : ''}</td><td class="whitespace-nowrap">${x.id && isOwner() ? `<button class="${BG} !py-0.5" title="Edit payment" onclick="A.payEditH('due','${x.id}','${id}')">✏️</button> <button class="${BR} !py-0.5" title="Delete payment" onclick="A.payDelH('due','${x.id}','${id}')">🗑</button>` : ''}</td></tr>`).join('') || `<tr><td colspan="5" class="text-center py-4 text-slate-400">${phdF('due', id).from || phdF('due', id).to ? 'No history in this date range' : 'No history'}</td></tr>`;
A.custHist = id => {
  const c = S.customers.find(x => x.id === id); if (!c) return; PAYCTX = null;
  modal('History — ' + esc(c.name), `<div class="flex flex-wrap items-center justify-between gap-2 mb-2"><div class="text-sm">Current due: <b class="${num(c.due) > 0 ? 'text-red-600' : 'text-emerald-700'}">${money(c.due)}</b></div>${isOwner() ? `<button class="${BR} !py-1" onclick="A.payDelDate('due','${id}')">🗓 Delete payments by date</button>` : ''}</div>${phdBar('due', id)}<div id="sph_sum" class="mb-2">${custHistSumHTML(id)}</div>
  <div class="scroll-x"><table class="tbl"><thead><tr><th>Date</th><th>Details</th><th>Due added</th><th>Paid</th><th></th></tr></thead><tbody id="sph_body">${custHistRowsHTML(id)}</tbody></table></div>`, true);
};
const phdRefresh = (t, id) => { const sm = $('#sph_sum'), b = $('#sph_body'); if (sm) sm.innerHTML = t === 'sup' ? supPaySumHTML(id) : custHistSumHTML(id); if (b) b.innerHTML = t === 'sup' ? supPayRowsHTML(id) : custHistRowsHTML(id); };
A.phdSet = (t, id, k, v) => { phdF(t, id)[k] = /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : ''; phdRefresh(t, id); };
A.phdRange = (t, id, r) => { const f = phdF(t, id), d = today(); if (r === 'today') { f.from = f.to = d; } else if (r === 'month') { f.from = d.slice(0, 8) + '01'; f.to = d; } else { f.from = f.to = ''; } const a = $('#phd_from'), b = $('#phd_to'); if (a) a.value = f.from; if (b) b.value = f.to; phdRefresh(t, id); };

/* ---------- 3. barcode print: quantity stepper (default copies = 1, nothing is auto-selected) ---------- */
A.bcQty = (i, d) => { const r = bcState().lines[i]; if (!r) return; r.copies = Math.max(0, Math.min(500, Math.floor(num(r.copies)) + d)); if ($('#bcLines')) $('#bcLines').innerHTML = bcLinesHTML(); bcRefresh(); };

/* ---------- 6. online orders: collapsed cards, click header to expand / collapse ---------- */
const ORDO = {};
A.ordTog = id => { ORDO[id] = !ORDO[id]; const b = $('#ordb_' + id), c = $('#ordc_' + id); if (b) b.classList.toggle('hidden', !ORDO[id]); if (c) c.textContent = ORDO[id] ? '▲' : '▼'; };


/* =====================================================================
   UPDATE 11 — Direct Barcode Print keyboard selection • separate Invoice / Barcode print settings
               • clean header, bottom-locked footer, QR-ready printing
   ===================================================================== */

/* ---------- 1. Direct Barcode Print search: Enter on a barcode adds it; ▲ ▼ move the highlight, Enter adds it ---------- */
const BCK = { i: 0, j: 0 };
const bcRowsEl = () => { const r = $('#bcRes'); return r ? [...r.children].filter(x => x.querySelector && x.querySelector('.sz')) : []; };
function bcMark() {
  const rows = bcRowsEl(); if (!rows.length) return;
  BCK.i = Math.max(0, Math.min(rows.length - 1, BCK.i));
  rows.forEach((r, n) => { r.classList.toggle('kb-row', n === BCK.i); const bs = [...r.querySelectorAll('.sz')]; bs.forEach((b, k) => b.classList.toggle('kb-hl', n === BCK.i && k === Math.min(BCK.j, bs.length - 1))); });
  const cur = rows[BCK.i]; if (cur && cur.scrollIntoView) cur.scrollIntoView({ block: 'nearest' });
}
A.bcQ = v => { bcState().q = v; const r = $('#bcRes'); if (r) r.innerHTML = bcResHTML(); BCK.i = 0; BCK.j = 0; bcMark(); };
function bcExact(q) {
  q = String(q || '').trim().toLowerCase(); if (!q) return null;
  for (const it of S.items) {
    if (String(it.sku || '').toLowerCase() === q) return { it, v: '' };
    const v = variantsOf(it).find(x => String(x.barcode || '').toLowerCase() === q); if (v) return { it, v: v.id };
  }
  return null;
}
A.bcKey = e => {
  const k = e.key, rows = bcRowsEl();
  if (k === 'ArrowDown' || k === 'ArrowUp') {
    if (!rows.length) return; e.preventDefault();
    BCK.i = k === 'ArrowDown' ? Math.min(rows.length - 1, BCK.i + 1) : Math.max(0, BCK.i - 1); BCK.j = 0; bcMark();
  } else if ((k === 'ArrowRight' || k === 'ArrowLeft') && rows.length) {
    const n = rows[Math.min(BCK.i, rows.length - 1)].querySelectorAll('.sz').length;
    if (n > 1) { e.preventDefault(); BCK.j = k === 'ArrowRight' ? Math.min(n - 1, BCK.j + 1) : Math.max(0, BCK.j - 1); bcMark(); }
  } else if (k === 'Enter') {
    e.preventDefault(); e.stopPropagation();
    const inp = e.target, q = String(inp.value || '').trim(); if (!q) return;
    const ex = bcExact(q);
    if (ex) {                                                                  // exact barcode (scanner / typed) → add straight away
      const B = bcState(), line = B.lines.find(x => x.itemId === ex.it.id && (x.vkey || '') === (ex.v || '') && !x.size);
      if (line) { line.copies = Math.min(500, num(line.copies) + 1); if ($('#bcLines')) $('#bcLines').innerHTML = bcLinesHTML(); bcRefresh(); toast('Copies +1 — ' + ex.it.name, 'info'); }
      else A.bcAdd(ex.it.id, ex.v, '');
      B.q = ''; inp.value = ''; const r = $('#bcRes'); if (r) r.innerHTML = bcResHTML(); BCK.i = 0; BCK.j = 0; inp.focus(); return;
    }
    if (rows.length) {                                                          // name search → add the highlighted result
      const bs = [...rows[Math.min(BCK.i, rows.length - 1)].querySelectorAll('.sz')], b = bs[Math.min(BCK.j, bs.length - 1)];
      if (b) { b.click(); inp.focus(); return; }
    }
    toast('No product found for “' + q + '”', 'err');
  }
};
{ const b0 = PAGES.barcode; PAGES.barcode = () => { const r = b0(); const x = r.after; r.after = () => { x && x(); BCK.i = 0; BCK.j = 0; bcMark(); }; return r; }; }

/* ---------- 2. Print Settings: Invoice section and Barcode section are separate; one canonical state (PS) ---------- */
/* storage:  rak_print_invoice  = invoice keys only   •   rak_print_barcode = barcode keys only   (legacy "printSettings" is still written too) */
const psHas = id => !!document.getElementById(id);
function psCollect(part = 'all') {
  if (part !== 'bc') {
    if (psHas('ps_paper')) PS.paper = val('ps_paper');
    if (psHas('ps_auto')) PS.autoPrint = chk('ps_auto');
    if (psHas('ps_head')) PS.header = val('ps_head').trim();
    if (psHas('ps_foot')) PS.footer = val('ps_foot').trim();
    if (psHas('ps_tpl')) PS.tpl = val('ps_tpl');
    if (psHas('ps_bdr')) PS.bdr = val('ps_bdr');
    if (psHas('ps_w58')) PS.w58 = val('ps_w58');
  }
  if (part !== 'inv') {
    if (psHas('ps_bmode')) PS.bcMode = val('ps_bmode');
    if (psHas('ps_bsize')) PS.bcSize = val('ps_bsize');
    if (BC_FIELDS.every(([k]) => psHas('ps_f_' + k))) PS.bcFields = Object.fromEntries(BC_FIELDS.map(([k]) => [k, chk('ps_f_' + k)]));
  }
}
const setSave0 = A.setSave;                                                      // store settings → Firestore (unchanged)
A.setSave = () => { psCollect('all'); { const sf = $('#s_fmt'); if (sf && psHas('ps_paper')) sf.value = PS.paper; } LS.set('printSettings', PS); bcApplyDefaults(); return setSave0(); };
function psSaveCore(part) {
  psCollect(part); LS.set('printSettings', PS); if (part !== 'inv') bcApplyDefaults();
  if ($('#s_name')) return A.setSave();                                           // Settings page: one click saves store + print settings together
  const p = $('#ps_policy');
  if (p && p.value !== (S.settings.footer || '')) return run(async () => { const ts = Date.now(); await setDoc(sdoc('meta', 'settings'), { footer: p.value, cfgTs: ts }, { merge: true }); S.settings.footer = p.value; S.settings.cfgTs = ts; cfgSaveStore({ ...S.settings, cfgTs: ts }); toast('Print settings saved'); });
  toast(part === 'inv' ? 'Invoice print settings saved' : part === 'bc' ? 'Barcode print settings saved' : 'Print settings saved');
}
A.psSave = silent => { if (silent === true) { psCollect('all'); LS.set('printSettings', PS); bcApplyDefaults(); return; } return psSaveCore('all'); };
A.psSaveInv = () => psSaveCore('inv');
A.psSaveBc = () => psSaveCore('bc');
A.psPolicySync = v => { const s = $('#s_ft'); if (s) s.value = v; };
document.addEventListener('input', e => { if (e.target && e.target.id === 's_ft') { const p = $('#ps_policy'); if (p) p.value = e.target.value; } });
printSettingsHTML = () => {
  const B = PS, f = B.bcFields, st = S.settings;
  const inv = `<div class="rounded-xl border-2 border-indigo-200 p-3 mb-4"><div class="font-bold text-indigo-700 mb-2">🧾 Invoice Print Settings <span class="text-xs font-normal text-slate-500">(own storage: rak_print_invoice)</span></div>
    <div class="grid md:grid-cols-2 gap-3">
    <div><label class="${LBL}">Invoice Paper Size</label><select id="ps_paper" class="${IN}">${paperOpts(paperSize())}</select></div>
    <div class="flex items-end"><label class="flex items-center gap-2 text-sm font-semibold"><input id="ps_auto" type="checkbox" ${B.autoPrint ? 'checked' : ''}> Auto Print after saving a bill <span class="font-normal text-slate-500">(off = open preview first)</span></label></div>
    <div><label class="${LBL}">Invoice Header Note (under store name — leave blank for none)</label><input id="ps_head" class="${IN}" value="${esc(B.header)}" placeholder="e.g. Quality clothes at fair price"></div>
    <div><label class="${LBL}">Invoice Footer Note (thank-you line, printed last)</label><input id="ps_foot" class="${IN}" value="${esc(B.footer)}" placeholder="Thank You! Visit Again"></div>
    <div class="md:col-span-2"><label class="${LBL}">Exchange Policy / Footer text (printed at the bottom — same field as in Store Settings)</label><textarea id="ps_policy" rows="2" class="${IN}" oninput="A.psPolicySync(this.value)">${esc(st.footer || '')}</textarea></div>
    <div class="md:col-span-2 rounded-lg border bg-slate-50 p-2"><div class="text-xs font-semibold mb-2">🧾 58 mm thermal slip — template, frame &amp; live preview</div>
      <div class="grid sm:grid-cols-3 gap-2"><div><label class="${LBL}">Template</label><select id="ps_tpl" class="${IN}" onchange="A.tplPrev()">${TPL_LIST.map(([k, n]) => `<option value="${k}" ${tplOpts().tpl === k ? 'selected' : ''}>${n}</option>`).join('')}</select></div>
        <div><label class="${LBL}">Border style</label><select id="ps_bdr" class="${IN}" onchange="A.tplPrev()">${BDR_LIST.map(([k, n]) => `<option value="${k}" ${tplOpts().bdr === k ? 'selected' : ''}>${n}</option>`).join('')}</select></div>
        <div><label class="${LBL}">Print width</label><select id="ps_w58" class="${IN}" onchange="A.tplPrev()">${W58_LIST.map(([k, n]) => `<option value="${k}" ${tplOpts().w === k ? 'selected' : ''}>${n}</option>`).join('')}</select></div></div>
      <div class="text-xs rounded bg-amber-50 border border-amber-200 text-amber-800 px-2 py-1.5 mt-2">🖨 In the browser Print window set <b>Margins: None</b> and <b>Scale: 100%</b> (or Default). If the right border is cut, choose a narrower “Print width”. Applies to 58 mm paper; 80 mm keeps its own layout.</div>
      <div class="mt-2 overflow-auto flex justify-center bg-slate-200 rounded p-2"><div id="tplPrev" class="shadow" style="width:58mm">${thermalTplHTML(demoSale(), tplOpts())}</div></div></div>
    <div class="md:col-span-2 flex flex-wrap gap-3 text-sm items-center"><label>ইনভয়েসে স্টোর নামের সাইজ % <input type="number" min="60" max="250" step="10" class="border rounded w-20" value="${num(PS.nameSize) || 100}" onchange="A.nameStyle('nameSize',this.value)"></label>
      <label>জায়গা <select class="border rounded" onchange="A.nameStyle('nameAlign',this.value)">${['left', 'center', 'right'].map(v => `<option ${(PS.nameAlign || 'center') === v ? 'selected' : ''}>${v}</option>`).join('')}</select></label></div>
    <div class="md:col-span-2">${qrSwitchHTML()} <span class="text-xs text-slate-500 ml-1">controls the UPI QR block on the invoice preview and the printout</span></div></div>
    <div class="flex flex-wrap gap-2 mt-3 justify-end"><button class="${BG}" onclick="A.psTest(0)">👁 Preview Invoice</button><button class="${BG}" onclick="A.psTest(1)">🖨 Test Print</button><button class="${BP}" onclick="A.psSaveInv()">Save Invoice Settings</button></div></div>`;
  const bc = `<div class="rounded-xl border-2 border-emerald-200 p-3"><div class="font-bold text-emerald-700 mb-2">🏷 Barcode Print Settings <span class="text-xs font-normal text-slate-500">(own storage: rak_print_barcode)</span></div>
    <div class="grid md:grid-cols-2 gap-3">
    <div><label class="${LBL}">Default Barcode Print Mode</label><select id="ps_bmode" class="${IN}"><option value="die" ${B.bcMode === 'die' ? 'selected' : ''}>Die-Cut Sticker</option><option value="a4" ${B.bcMode === 'a4' ? 'selected' : ''}>A4 Sticker Sheet</option></select></div>
    <div><label class="${LBL}">Default Barcode Template Size</label><select id="ps_bsize" class="${IN}">${Object.entries(BC_SIZES).map(([k, s]) => `<option value="${k}" ${B.bcSize === k ? 'selected' : ''}>${s.label}</option>`).join('')}</select></div>
    <div class="md:col-span-2"><label class="${LBL}">Default label tick marks</label><div class="flex flex-wrap gap-4 text-sm">${BC_FIELDS.map(([k, l]) => `<label class="flex items-center gap-2"><input id="ps_f_${k}" type="checkbox" ${f[k] ? 'checked' : ''}> ${l}</label>`).join('')}</div></div></div>
    <div class="flex flex-wrap gap-2 mt-3 justify-end"><button class="${BG}" onclick="A.closeModal();A.bcOpen([])">🏷 Barcode Print</button><button class="${BP}" onclick="A.psSaveBc()">Save Barcode Settings</button></div></div>
    <p class="text-xs text-slate-500 mt-2">Saved on this device (browser localStorage) and kept after refresh. Saving here or with “Save Settings” stores the same settings — nothing is overwritten with blanks. The sidebar, buttons and panels are hidden automatically while printing.</p>`;
  return inv + bc;
};

/* ---------- 3. invoice header / footer / QR ---------- */
const hdrKey = x => String(x ?? '').replace(/\s+/g, ' ').trim().toLowerCase();
const hdrLines = () => {                                                         // header note + tagline: no blanks, no copy of the store name, no repeats
  const st = S.settings, seen = new Set([hdrKey(invName())]), out = [];
  [PS.header, st.tagline].forEach(x => { const t = String(x ?? '').replace(/\s+/g, ' ').trim(), k = hdrKey(t); if (!t || /thank\s*you/i.test(t) || seen.has(k)) return; seen.add(k); out.push(t); });
  return out;
};
const footLines = () => {                                                        // exchange policy / notes first, thank-you line always last
  const st = S.settings, seen = new Set(), main = [], tail = [];
  [st.footer, PS.footer].forEach(x => String(x ?? '').split(/\r?\n/).map(s => s.trim()).filter(Boolean).forEach(s => { const k = hdrKey(s); if (seen.has(k)) return; seen.add(k); (/thank\s*you/i.test(s) ? tail : main).push({ text: s }); }));
  if (!tail.length) tail.push({ text: 'Thank you! Visit again.', bold: true });
  return [...main.map(x => ({ ...x, tail: false })), ...tail.map(x => ({ ...x, tail: true }))];
};
const qrUploaded = () => { const u = String(S.settings.upiQr || '').trim(); return /^(data:image\/|https?:\/\/)/i.test(u) ? u : ''; };
function qrFallback(s) {                                                         // uploaded QR image (shop's own QR) when no UPI ID / QR library is available
  const u = qrUploaded(); if (!u) return null;
  const img = `<img alt="QR" style="display:block;width:100%;height:auto" src="${esc(u)}">`;
  return { img, svg: img, label: 'Scan to pay (UPI)' };
}
{
  const st = document.createElement('style');
  st.textContent = `
  .rcpt-name{line-height:1.25;padding-top:1mm}
  @media print{
    #printArea .rcpt{break-inside:avoid;page-break-inside:avoid;break-after:avoid;page-break-after:avoid}
    #printArea .rcpt .inv-foot{break-inside:avoid;page-break-inside:avoid}
    #printArea .inv-bill{display:flex;flex-direction:column;box-sizing:border-box}
    #printArea .inv-bill.inv-a4{min-height:268mm}
    #printArea .inv-bill.inv-a5{min-height:188mm}
    #printArea .inv-bill .inv-foot{margin-top:auto;break-inside:avoid;page-break-inside:avoid}
  }`;
  document.head.appendChild(st);
}


/* =====================================================================
   UPDATE 12 — thermal (58 / 80 mm) print fixes
   1. store name printed once, no hard-coded fallback   2. one isolated, page-broken sheet per receipt (no leak into the next print)
   3. crisp PNG UPI QR above the thank-you line, print waits until it is decoded   4. Save Settings / Save Print Settings share one stored config
   ===================================================================== */

/* ---------- 1. store name for invoices: exactly what is saved; the factory default "My Store" is never printed ---------- */
const invName = () => { const st = S.settings, n = String(st.storeName ?? '').trim(); return (n === DEF_SETTINGS.storeName && !num(st.cfgTs)) ? '' : n; };

/* ---------- 3. QR as a PNG <img> (rendered on a canvas, converted with toDataURL) ---------- */
function qrPngImg(q, n) {
  try {
    const sc = 8, pd = 2, sz = (n + 2 * pd) * sc, c = document.createElement('canvas'); c.width = c.height = sz;
    const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, sz, sz); x.fillStyle = '#000';
    for (let r = 0; r < n; r++) for (let k = 0; k < n; k++) if (q.isDark(r, k)) x.fillRect((k + pd) * sc, (r + pd) * sc, sc, sc);
    return `<img alt="QR" width="130" height="130" style="display:block;width:100%;height:auto;image-rendering:pixelated" src="${c.toDataURL('image/png')}">`;
  } catch (e) { console.error(e); return ''; }
}

/* ---------- 4. one stored config: print settings (PS) + the invoice-related store settings, both written by BOTH save buttons ---------- */
const STORE_CFG_KEYS = ['storeName', 'tagline', 'address', 'phone', 'gstin', 'footer', 'invoiceFormat', 'upiId', 'upiName', 'upiQr'];
const cfgGet = () => LS.get('rak_unified_config', {}) || {};
function cfgSaveStore(d) {
  const c = cfgGet(), st = {}; STORE_CFG_KEYS.forEach(k => { if (d[k] !== undefined) st[k] = d[k]; });
  c.v = 1; c.store = st; c.storeTs = num(d.cfgTs) || Date.now(); LS.set('rak_unified_config', c);
}
function cfgOverlay(data) {                                                       // a save that is newer than the server copy is never reverted on reload
  const c = cfgGet(); if (c.store && num(c.storeTs) > num(data.cfgTs)) STORE_CFG_KEYS.forEach(k => { if (c.store[k] !== undefined) S.settings[k] = c.store[k]; });
}
/* "Default invoice format" (Store Settings) and "Invoice Paper Size" (Print Settings) are the same setting → keep them equal */
document.addEventListener('change', e => {
  const id = e.target && e.target.id;
  if (id === 's_fmt') { const p = $('#ps_paper'); if (p) p.value = e.target.value; }
  else if (id === 'ps_paper') { const s = $('#s_fmt'); if (s) s.value = e.target.value; }
});

/* ---------- 2. isolation: clear the print container after every print; one block-level, page-broken sheet per receipt ---------- */
window.addEventListener('afterprint', () => { const pa = $('#printArea'); if (pa) pa.innerHTML = ''; if (pageStyle) pageStyle.textContent = ''; });
{
  const st = document.createElement('style');
  st.textContent = `
  .rcpt-sheet{display:block;width:100%;box-sizing:border-box;clear:both}
  .rcpt-feed{height:0}
  .rcpt>div{display:block}
  .rcpt .qr{image-rendering:pixelated;filter:contrast(150%);-webkit-print-color-adjust:exact;print-color-adjust:exact}
  .rcpt .qr img{image-rendering:pixelated}
  @media print{
    .rcpt-sheet{display:block!important;break-after:page;page-break-after:always;break-inside:avoid;page-break-inside:avoid;overflow:visible}
    .rcpt-feed{height:14mm}
    #printArea .rcpt .qr{filter:contrast(150%)}
  }`;
  document.head.appendChild(st);
}


/* =====================================================================
   UPDATE 13 — Payment Gateway inside the ERP (Razorpay / Cashfree)
     • Store Settings → "💳 Payment Gateway" card (owner only)
     • Invoice preview / saved bill → "💳 অনলাইন পেমেন্ট" button
     • Checkout failed / closed → QR + UTR fallback form
   Only PUBLIC values are stored here. Secret keys live on the server (Firebase Functions / Apps Script).
   Existing UPI ID and uploaded QR image (Store Settings above) are reused for the fallback.
   ===================================================================== */
const gwCfg = () => {
  const s = S.settings || {};
  return {
    provider: s.pgProvider === 'razorpay' || s.pgProvider === 'cashfree' ? s.pgProvider : '',
    mode: s.pgMode === 'live' ? 'live' : 'test',
    rzpKey: String(s.pgRzpKey || '').trim(), create: String(s.pgCreateUrl || '').trim(),
    verify: String(s.pgVerifyUrl || '').trim(), utr: String(s.pgUtrUrl || '').trim()
  };
};
const gwOn = () => { const c = gwCfg(); return featOn('gateway') && !!c.provider && !!c.create && !!c.verify && (c.provider !== 'razorpay' || !!c.rzpKey); };
const gwName = p => p === 'razorpay' ? 'Razorpay' : p === 'cashfree' ? 'Cashfree' : 'Off';
const gwBtnHTML = id => gwOn() ? `<button class="${BP} !bg-emerald-600 hover:!bg-emerald-700" onclick="A.gwOpenSale('${id}')">💳 অনলাইন পেমেন্ট</button>` : '';

/* ---------- Store Settings card ---------- */
const gwSettingsCard = () => {
  const c = gwCfg();
  return card(`<div class="font-semibold mb-1">💳 Payment Gateway (Razorpay / Cashfree)</div>
    <p class="text-xs text-slate-500 mb-3">অনলাইন পেমেন্ট নেওয়ার জন্য। এখানে শুধু <b>public</b> তথ্য দিন। <b class="text-red-600">Key Secret / Webhook Secret এখানে কখনো দেবেন না</b> — সেগুলো শুধু সার্ভারে (Firebase secrets / Apps Script properties) থাকবে। প্রথমে অবশ্যই Test মোডে পরীক্ষা করুন।</p>
    <div class="grid md:grid-cols-2 gap-3">
      <div><label class="${LBL}">Gateway</label><select id="pg_prov" class="${IN}" onchange="A.gwProvChange()"><option value="" ${!c.provider ? 'selected' : ''}>Off (বন্ধ)</option><option value="razorpay" ${c.provider === 'razorpay' ? 'selected' : ''}>Razorpay</option><option value="cashfree" ${c.provider === 'cashfree' ? 'selected' : ''}>Cashfree</option></select></div>
      <div><label class="${LBL}">Mode</label><select id="pg_mode" class="${IN}"><option value="test" ${c.mode === 'test' ? 'selected' : ''}>Test (sandbox)</option><option value="live" ${c.mode === 'live' ? 'selected' : ''}>Live (আসল টাকা)</option></select></div>
      <div id="pg_key_box" class="md:col-span-2 ${c.provider === 'razorpay' ? '' : 'hidden'}"><label class="${LBL}">Razorpay Key Id (public — rzp_test_… বা rzp_live_…)</label><input id="pg_key" class="${IN}" autocomplete="off" value="${esc(c.rzpKey)}" placeholder="rzp_test_XXXXXXXXXXXXXX"></div>
      <div class="md:col-span-2"><label class="${LBL}">Create-order URL (HTTPS)</label><input id="pg_create" class="${IN}" autocomplete="off" value="${esc(c.create)}" placeholder="https://asia-south1-PROJECT.cloudfunctions.net/createOrder"></div>
      <div class="md:col-span-2"><label class="${LBL}">Verify-payment URL (HTTPS)</label><input id="pg_verify" class="${IN}" autocomplete="off" value="${esc(c.verify)}" placeholder="https://…/verifyPayment"></div>
      <div class="md:col-span-2"><label class="${LBL}">UTR submit URL (HTTPS, ফলব্যাকের জন্য)</label><input id="pg_utr" class="${IN}" autocomplete="off" value="${esc(c.utr)}" placeholder="https://…/submitUtr"></div>
    </div>
    <p class="text-xs text-slate-500 mt-2">ফলব্যাক QR-এর জন্য উপরের “UPI ID” ও “Your QR code image” ঘর ব্যবহার হয়। Apps Script হলে তিনটি URL-এ একই /exec লিংক দিন।</p>
    <div class="mt-3 flex flex-wrap justify-end gap-2"><button class="${BG}" onclick="A.gwTest()">🔌 Test connection</button><button class="${BP}" onclick="A.gwSave()">Save Gateway Settings</button></div>`, 'mb-4');
};
A.gwProvChange = () => { const b = $('#pg_key_box'); if (b) b.classList.toggle('hidden', val('pg_prov') !== 'razorpay'); };
const gwForm = () => {
  const prov = val('pg_prov'), mode = val('pg_mode') === 'live' ? 'live' : 'test', key = val('pg_key').trim(), urls = [val('pg_create').trim(), val('pg_verify').trim(), val('pg_utr').trim()];
  if (prov && prov !== 'razorpay' && prov !== 'cashfree') throw new Error('Choose a valid gateway');
  if (prov === 'razorpay') {
    if (!/^rzp_(test|live)_[A-Za-z0-9]{6,}$/.test(key)) throw new Error('Razorpay Key Id must look like rzp_test_xxxx or rzp_live_xxxx. Paste only the PUBLIC Key Id — never the Key Secret.');
    if (mode === 'test' && key.startsWith('rzp_live_')) throw new Error('Mode is Test but the key is a LIVE key');
    if (mode === 'live' && key.startsWith('rzp_test_')) throw new Error('Mode is Live but the key is a TEST key');
  }
  urls.forEach(u => { if (u && !/^https:\/\/[^\s]+$/i.test(u)) throw new Error('URLs must start with https://'); });
  if (prov && !urls[0]) throw new Error('Create-order URL is required');
  if (prov && !urls[1]) throw new Error('Verify-payment URL is required — without it a payment cannot be confirmed');
  return { prov, mode, key: prov === 'razorpay' ? key : '', urls };
};
A.gwSave = () => run(async () => {
  if (!featOn('gateway')) { upgradeNotice('gateway'); return; }
  const f = gwForm(), d = { pgProvider: f.prov, pgMode: f.mode, pgRzpKey: f.key, pgCreateUrl: f.urls[0], pgVerifyUrl: f.urls[1], pgUtrUrl: f.urls[2] };
  await setDoc(sdoc('meta', 'settings'), d, { merge: true });
  Object.assign(S.settings, d);
  toast(f.prov ? gwName(f.prov) + ' gateway saved (' + (f.mode === 'live' ? 'LIVE' : 'TEST') + ')' : 'Payment gateway turned off');
});
A.gwTest = () => run(async () => {
  if (!featOn('gateway')) { upgradeNotice('gateway'); return; }
  const f = gwForm(); if (!f.prov) throw new Error('Choose a gateway first');
  const r = await gwPost(f.urls[0], 'ping', { provider: f.prov });
  toast('Connected ✔ — ' + gwName(r.provider || f.prov) + (r.configured === false ? ' (server secrets are NOT set yet)' : ' server is ready'), r.configured === false ? 'err' : 'ok');
});

/* ---------- server calls (text/plain JSON → no CORS preflight; works with Firebase Functions and Apps Script) ---------- */
async function gwPost(url, action, payload) {
  const ctl = new AbortController(), tm = setTimeout(() => ctl.abort(), 20000);
  try {
    const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ action, ...payload }), signal: ctl.signal });
    const txt = await r.text(); let j;
    try { j = JSON.parse(txt); } catch (e) { throw new Error('Server did not return a valid answer (' + r.status + ')'); }
    if (!r.ok || j.ok === false) throw new Error(j.error || ('Server error ' + r.status));
    return j;
  } catch (e) {
    if (e.name === 'AbortError') throw new Error('Server did not respond in time — check the internet and try again');
    throw e;
  } finally { clearTimeout(tm); }
}
const gwLoaded = {};
function gwLoad(src, ready) {
  if (ready()) return Promise.resolve();
  if (gwLoaded[src]) return gwLoaded[src];
  return gwLoaded[src] = new Promise((res, rej) => {
    const s = document.createElement('script'), t = setTimeout(() => { delete gwLoaded[src]; rej(new Error('Checkout script timed out')); }, 12000);
    s.src = src; s.async = true;
    s.onload = () => { clearTimeout(t); ready() ? res() : (delete gwLoaded[src], rej(new Error('Checkout script not available'))); };
    s.onerror = () => { clearTimeout(t); delete gwLoaded[src]; rej(new Error('Could not load the payment script — check the internet / ad-blocker')); };
    document.head.appendChild(s);
  });
}

/* ---------- payment window ---------- */
const GW = { busy: false, ctx: null, settled: false };
const gwEl = id => document.getElementById(id);
function gwMsg(kind, text) {
  const e = gwEl('gw_msg'); if (!e) return;
  const c = { err: 'bg-red-50 text-red-700 border-red-200', ok: 'bg-emerald-50 text-emerald-700 border-emerald-200', warn: 'bg-amber-50 text-amber-800 border-amber-200', info: 'bg-blue-50 text-blue-700 border-blue-200' }[kind] || '';
  e.className = text ? `mt-3 rounded-lg border px-3 py-2 text-sm whitespace-pre-line ${c}` : 'hidden'; e.textContent = text || '';
}
function gwBtn(b) { const e = gwEl('gw_pay'); if (e) { e.disabled = b; e.textContent = b ? '⏳ অপেক্ষা করুন…' : '💳 Pay Now'; } }
const gwRead = () => ({
  orderId: val('gw_oid').trim(), amount: Math.round(Number(val('gw_amt')) * 100) / 100, name: val('gw_nm').trim(),
  mobile: val('gw_mb').replace(/[\s-]/g, '').replace(/^(\+91|91|0)(?=\d{10}$)/, '')
});
function gwValidate(f) {
  const e = [];
  if (!/^[A-Za-z0-9_\-\/.]{3,40}$/.test(f.orderId)) e.push('• Order ID 3–40 অক্ষর (ইংরেজি অক্ষর, সংখ্যা, - _ / .)');
  if (!(f.amount >= 1 && f.amount <= 500000)) e.push('• Amount ₹1 থেকে ₹5,00,000 এর মধ্যে দিন');
  if (f.name.length < 2) e.push('• Customer Name লিখুন');
  if (!/^[6-9]\d{9}$/.test(f.mobile)) e.push('• সঠিক ১০ অঙ্কের মোবাইল নম্বর দিন');
  return e;
}
A.gwOpenSale = id => {
  const s = getSale(id); if (!s) return toast('Bill not found yet, try again', 'err');
  const due = num(s.payments?.due);
  A.gwOpen({ orderId: String(s.no || '').slice(0, 40), amount: due > 0 ? due : num(s.total), name: s.customerName || '', mobile: String(s.customerPhone || '').replace(/\D/g, '').slice(-10), saleId: id, customerId: s.customerId || '', due });
};
A.gwOpen = (o = {}) => {
  if (!featOn('gateway')) return upgradeNotice('gateway');
  if (!gwOn()) return toast('আগে Store Settings → Payment Gateway সেট করুন', 'err');
  const c = gwCfg(); GW.busy = false; GW.settled = false; GW.ctx = { saleId: o.saleId || '', customerId: o.customerId || '', due: num(o.due) };
  modal(`💳 অনলাইন পেমেন্ট — ${gwName(c.provider)} <span class="chip ${c.mode === 'live' ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-800'}">${c.mode === 'live' ? 'LIVE' : 'TEST'}</span>`, `
    <div id="gw_form" class="space-y-3">
      <div class="grid grid-cols-2 gap-3">
        <div><label class="${LBL}">Order ID</label><input id="gw_oid" class="${IN}" maxlength="40" autocomplete="off" value="${esc(o.orderId || '')}"></div>
        <div><label class="${LBL}">Amount (₹ INR)</label><input id="gw_amt" type="number" min="1" step="0.01" inputmode="decimal" class="${IN}" value="${o.amount ? esc(String(Math.round(num(o.amount) * 100) / 100)) : ''}"></div>
        <div><label class="${LBL}">Customer Name</label><input id="gw_nm" class="${IN}" maxlength="60" autocomplete="off" value="${esc(o.name || '')}"></div>
        <div><label class="${LBL}">Mobile Number</label><input id="gw_mb" type="tel" inputmode="numeric" class="${IN}" maxlength="16" autocomplete="off" value="${esc(o.mobile || '')}"></div>
      </div>
      <button id="gw_pay" class="${BP} w-full !py-3 !text-base" onclick="A.gwPay()">💳 Pay Now</button>
      <p class="text-xs text-slate-500">কার্ড/UPI-র তথ্য এই সফটওয়্যার দেখে বা সংরক্ষণ করে না — পেমেন্ট ${gwName(c.provider)}-এর নিরাপদ উইন্ডোতে হয়।</p>
    </div>
    <div id="gw_msg" class="hidden" role="alert"></div>
    <div id="gw_ok" class="hidden"></div>
    <div id="gw_fb" class="hidden"></div>
    <div class="flex justify-end mt-4"><button class="${BG}" onclick="A.closeModal()">Close</button></div>`, true);
  setTimeout(() => { const e = gwEl(o.orderId ? (o.amount ? 'gw_pay' : 'gw_amt') : 'gw_oid'); if (e) e.focus(); }, 80);
};
A.gwPay = async () => {
  if (GW.busy) return;
  const f = gwRead(), errs = gwValidate(f); if (errs.length) return gwMsg('err', errs.join('\n'));
  const c = gwCfg(); gwMsg('', ''); const fb = gwEl('gw_fb'); if (fb) fb.className = 'hidden';
  GW.busy = true; GW.settled = false; gwBtn(true);
  try {
    const ord = await gwPost(c.create, 'create_order', { provider: c.provider, orderId: f.orderId, amount: f.amount, name: f.name, mobile: f.mobile });
    if (c.provider === 'razorpay') {
      if (!ord.razorpay_order_id) throw new Error('Server did not return razorpay_order_id');
      await gwLoad('https://checkout.razorpay.com/v1/checkout.js', () => window.Razorpay);
      gwRzp(f, ord, c);
    } else {
      if (!ord.payment_session_id) throw new Error('Server did not return payment_session_id');
      await gwLoad('https://sdk.cashfree.com/js/v3/cashfree.js', () => window.Cashfree);
      await gwCf(f, ord, c);
    }
  } catch (e) { GW.busy = false; gwBtn(false); gwFail(f, e.message || 'Unknown error'); }
};
function gwRzp(f, ord, c) {
  const rzp = new window.Razorpay({
    key: ord.key_id || c.rzpKey, amount: ord.amount, currency: ord.currency || 'INR',
    name: S.settings.storeName || 'Store', description: 'Order ' + f.orderId, order_id: ord.razorpay_order_id,
    prefill: { name: f.name, contact: '+91' + f.mobile }, notes: { orderId: f.orderId }, theme: { color: '#4f46e5' },
    timeout: 600, retry: { enabled: true, max_count: 2 },
    modal: {
      escape: false, confirm_close: true,
      ondismiss: () => { if (GW.settled) return; GW.settled = true; GW.busy = false; gwBtn(false); gwFail(f, 'পেমেন্ট উইন্ডো বন্ধ করা হয়েছে — পেমেন্ট সম্পন্ন হয়নি।'); }
    },
    handler: resp => { if (GW.settled) return; GW.settled = true; GW.busy = false; gwBtn(false); gwSuccess(f, c, { razorpay_payment_id: resp.razorpay_payment_id, razorpay_order_id: resp.razorpay_order_id, razorpay_signature: resp.razorpay_signature }); }
  });
  rzp.on('payment.failed', r => {
    const er = (r && r.error) || {};
    gwMsg('err', 'পেমেন্ট ব্যর্থ: ' + (er.description || 'ব্যাংক/UPI পেমেন্ট গ্রহণ করেনি') + (er.reason ? ' (' + er.reason + ')' : '') + '\nআবার চেষ্টা করতে পারেন, অথবা নিচের QR + UTR পদ্ধতি ব্যবহার করুন।');
    gwFallback(f, 'অনলাইন পেমেন্ট ব্যর্থ হয়েছে। QR দিয়ে পাঠিয়ে UTR জমা দিন।');
  });
  rzp.open();
}
async function gwCf(f, ord, c) {
  const cf = window.Cashfree({ mode: c.mode === 'live' ? 'production' : 'sandbox' });
  let r; try { r = await cf.checkout({ paymentSessionId: ord.payment_session_id, redirectTarget: '_modal' }); } catch (e) { r = { error: { message: e.message } }; }
  GW.busy = false; gwBtn(false);
  if (r && r.error) return gwFail(f, 'পেমেন্ট ব্যর্থ বা বন্ধ করা হয়েছে' + (r.error.message ? ': ' + r.error.message : '') + '\nঅর্ডার: ' + ord.order_id);
  if (r && (r.paymentDetails || r.redirect)) return gwSuccess(f, c, { cf_order_id: ord.order_id });          // চূড়ান্ত নিশ্চয়তা সার্ভার ভেরিফাই দেবে
  gwFail(f, 'পেমেন্ট সম্পন্ন হয়নি।');
}
async function gwSuccess(f, c, ids) {
  const form = gwEl('gw_form'), ok = gwEl('gw_ok'), fb = gwEl('gw_fb'); if (!ok) return;
  if (form) form.className = 'hidden'; if (fb) fb.className = 'hidden'; gwMsg('', '');
  const rows = Object.entries(ids).map(([k, v], i) => `<div class="flex items-center justify-between gap-2 border rounded-lg px-3 py-2 mt-2 bg-slate-50"><div class="min-w-0"><div class="text-[11px] text-slate-500">${esc(k)}</div><code id="gw_id${i}" class="text-xs break-all"></code></div><button class="${BG} !py-1" onclick="A.gwCopy('gw_id${i}')">কপি</button></div>`).join('');
  ok.className = 'mt-2'; ok.innerHTML = `<div class="font-bold text-emerald-700 text-lg">✅ পেমেন্ট গ্রহণ করা হয়েছে</div><div id="gw_vb" class="mt-2 rounded-lg border px-3 py-2 text-sm bg-blue-50 text-blue-700 border-blue-200">সার্ভারে যাচাই হচ্ছে…</div>${rows}<div id="gw_after" class="flex flex-wrap gap-2 mt-3"></div>`;
  Object.values(ids).forEach((v, i) => { const e = gwEl('gw_id' + i); if (e) e.textContent = v || ''; });
  const vb = gwEl('gw_vb'), set = (k, t) => { vb.className = 'mt-2 rounded-lg border px-3 py-2 text-sm whitespace-pre-line ' + ({ ok: 'bg-emerald-50 text-emerald-700 border-emerald-200', err: 'bg-red-50 text-red-700 border-red-200' }[k]); vb.textContent = t; };
  try {
    const vr = await gwPost(c.verify, 'verify', { provider: c.provider, orderId: f.orderId, ...ids });
    set('ok', '✅ সার্ভার ভেরিফিকেশন সম্পন্ন — পেমেন্ট নিশ্চিত' + (num(vr.amount) > 0 ? ': ' + money(num(vr.amount) / 100) + (Math.abs(num(vr.amount) / 100 - f.amount) > 0.009 ? ' (ফর্মের অঙ্ক ' + money(f.amount) + ' থেকে আলাদা — সার্ভারের অঙ্কই সঠিক)' : '') : '') + '।\nহিসাবে তোলার জন্য নিচের বোতাম ব্যবহার করুন (স্বয়ংক্রিয়ভাবে বকেয়া কমে না)।');
    const a = gwEl('gw_after');
    if (a && GW.ctx && GW.ctx.customerId && GW.ctx.due > 0) a.innerHTML = `<button class="${BP}" data-c="${esc(GW.ctx.customerId)}" onclick="A.collectForm(this.dataset.c)">💰 Customer Payment-এ রেকর্ড করুন</button>`;
  } catch (e) {
    set('err', '❌ সার্ভার ভেরিফিকেশন ব্যর্থ: ' + e.message + '\nপেমেন্ট নিশ্চিত ধরবেন না — ' + gwName(c.provider) + ' Dashboard-এ মিলিয়ে নিন।');
  }
}
function gwFail(f, reason) { gwMsg('err', reason + '\n\nবিকল্প: নিচে QR স্ক্যান করে পাঠিয়ে UTR জমা দিন।'); gwFallback(f, reason); }

/* ---------- fallback: QR + UTR ---------- */
function gwFallback(f, reason) {
  const fb = gwEl('gw_fb'); if (!fb) return; GW.fb = f;
  const st = S.settings, up = typeof qrUploaded === 'function' ? qrUploaded() : '', upi = String(st.upiId || '').trim();
  let qr = '';
  if (up) qr = `<img alt="QR" src="${esc(up)}" class="h-52 mx-auto rounded-lg border bg-white p-2">`;                         // দোকানের নিজস্ব QR — সবচেয়ে নিরাপদ
  else if (upi && typeof qrcode !== 'undefined') {
    try {
      const q = qrcode(0, 'M'); q.addData('upi://pay?pa=' + encodeURIComponent(upi) + '&pn=' + encodeURIComponent(st.upiName || st.storeName || '') + '&am=' + num(f.amount).toFixed(2) + '&cu=INR&tn=' + encodeURIComponent('Order ' + f.orderId)); q.make();
      qr = `<img alt="QR" src="${q.createDataURL(6, 12)}" class="h-52 mx-auto rounded-lg border bg-white p-2" style="image-rendering:pixelated">`;
    } catch (e) { qr = ''; }
  }
  fb.className = 'mt-4 border-t pt-3';
  fb.innerHTML = `<div class="font-semibold mb-1">📲 QR + UTR জমা দিন</div><div id="gw_fbr" class="rounded-lg border px-3 py-2 text-sm bg-amber-50 text-amber-800 border-amber-200"></div>
    <ol class="text-sm list-decimal pl-5 my-2 space-y-1"><li>QR স্ক্যান করে <b>${esc(money(f.amount))}</b> পাঠান (GPay / PhonePe / Paytm / BHIM)।</li><li>অ্যাপে দেখানো <b>১২ সংখ্যার UTR / Ref No.</b> নিচে লিখুন।</li><li>ব্যাংকে মিলিয়ে নিশ্চিত করা হবে।</li></ol>
    ${qr || '<div class="text-sm text-red-600 mb-2">QR সেট করা নেই — Store Settings-এ “UPI ID” বা “Your QR code image” দিন।</div>'}
    ${upi ? `<div class="text-center text-sm mt-1">UPI ID: <b id="gw_upi"></b> <button class="${BG} !py-0.5" onclick="A.gwCopy('gw_upi')">কপি</button></div>` : ''}
    <label class="${LBL} mt-3">UTR / Reference নম্বর (১২ সংখ্যা)</label><input id="gw_utr" class="${IN}" inputmode="numeric" maxlength="12" autocomplete="off" placeholder="123456789012">
    <button id="gw_utrbtn" class="${BP} w-full mt-2 !bg-emerald-600 hover:!bg-emerald-700" onclick="A.gwUtr()">✔ UTR জমা দিন</button><div id="gw_utrmsg" class="hidden"></div>`;
  gwEl('gw_fbr').textContent = reason; const u = gwEl('gw_upi'); if (u) u.textContent = upi;
  fb.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}
A.gwUtr = async () => {
  const f = GW.fb; if (!f) return; const c = gwCfg(), m = gwEl('gw_utrmsg'), utr = val('gw_utr').replace(/\s/g, '');
  const say = (k, t) => { m.className = 'mt-2 rounded-lg border px-3 py-2 text-sm whitespace-pre-line ' + ({ ok: 'bg-emerald-50 text-emerald-700 border-emerald-200', err: 'bg-red-50 text-red-700 border-red-200', warn: 'bg-amber-50 text-amber-800 border-amber-200' }[k]); m.textContent = t; };
  if (!/^\d{12}$/.test(utr)) return say('err', 'UTR / Ref No. অবশ্যই ১২ সংখ্যার হতে হবে।');
  const payload = { provider: c.provider, orderId: f.orderId, amount: f.amount, name: f.name, mobile: f.mobile, utr, method: 'QR_UTR' };
  if (!c.utr) return say('warn', 'UTR submit URL সেট নেই, তাই জমা হয়নি। এই তথ্য দোকানে পাঠান:\n' + JSON.stringify(payload));
  const b = gwEl('gw_utrbtn'); b.disabled = true; b.textContent = '⏳ জমা হচ্ছে…';
  try { await gwPost(c.utr, 'utr', payload); say('ok', '✅ UTR জমা হয়েছে। ব্যাংকে মিলিয়ে নিশ্চিত করা হবে — নিশ্চিত হওয়ার আগে পেমেন্ট চূড়ান্ত ধরবেন না।'); }
  catch (e) { say('err', 'জমা ব্যর্থ: ' + e.message); }
  finally { b.disabled = false; b.textContent = '✔ UTR জমা দিন'; }
};
A.gwCopy = async id => {
  const e = gwEl(id); if (!e) return; const t = e.textContent;
  try { await navigator.clipboard.writeText(t); toast('Copied', 'info'); }
  catch (x) { const r = document.createRange(); r.selectNodeContents(e); const s = getSelection(); s.removeAllRanges(); s.addRange(r); try { document.execCommand('copy'); toast('Copied', 'info'); } catch (y) { } s.removeAllRanges(); }
};


/* =====================================================================
   UPDATE 14 — Payment Gateway is now a PLAN FEATURE controlled by the Super Admin
     • 🏷 Subscription Plans → Edit plan → tick "Payment Gateway (Razorpay / Cashfree)"
       (the existing "apply to customers on this plan" tick pushes it to current customers)
     • Owner sidebar: "💳 Payment Gateway" menu (🔒 + Upgrade button when the plan does not include it)
     • Store Settings page: gateway card (or a locked card) right above Print Settings
   ===================================================================== */
const gwSettingsOrLocked = () => featOn('gateway') ? gwSettingsCard() : card(`<div class="flex flex-wrap items-center justify-between gap-2"><div><div class="font-semibold">💳 Payment Gateway (Razorpay / Cashfree) <span class="chip bg-slate-200 text-slate-600">🔒 Locked</span></div><p class="text-xs text-slate-500 mt-1">এই সুবিধা আপনার <b>${esc(S.store?.planName || '')}</b> প্ল্যানে নেই। চালু করতে প্ল্যান আপগ্রেড করুন বা সাপোর্টে যোগাযোগ করুন।</p></div><button class="${BP}" onclick="A.renewForm()">Upgrade / Renew Plan</button></div>`, 'mb-4');
PAGES.paygw = () => ({
  html: title('💳 Payment Gateway') + gwSettingsCard() + card(`<div class="font-semibold mb-2">কীভাবে চালু করবেন</div>
    <ol class="list-decimal pl-5 text-sm space-y-1 text-slate-700">
      <li>Razorpay বা Cashfree-র টেস্ট অ্যাকাউন্ট খুলে <b>Key Id / App ID</b> নিন (Secret এখানে নয়)।</li>
      <li>সার্ভার (Google Apps Script বা Firebase Functions) বসিয়ে তার তিনটি HTTPS লিংক উপরে দিন।</li>
      <li><b>🔌 Test connection</b> চেপে দেখুন সার্ভার প্রস্তুত কি না, তারপর <b>Save Gateway Settings</b>।</li>
      <li>বিল সেভের পর Invoice Preview-তে <b>💳 অনলাইন পেমেন্ট</b> বোতাম আসবে।</li>
    </ol>`, 'mt-4')
});

/* =====================================================================
   UPDATE 15 — thermal slip: outer border, protected header, framed QR, print safety
   width = N characters + side padding + border, with border-box → the 32 / 42 character columns stay exactly as before
   ===================================================================== */
{
  const st = document.createElement('style');
  st.textContent = `
  .rcpt{box-sizing:border-box;border:1px solid #333;border-radius:2px;padding:10px;background:#fff;overflow:visible;-webkit-print-color-adjust:exact;print-color-adjust:exact}
  .rcpt-80{width:calc(42ch + 22px);font-size:2.6mm}
  .rcpt-58{width:calc(26ch + 14px);font-size:2.7mm;line-height:1.35;padding:6px}   /* 46 mm wide in total → inside the 48 mm head */
  .receipt-header{display:block;position:relative;z-index:2;clear:both;overflow:visible;padding-top:1px;margin-bottom:2px;break-inside:avoid;page-break-inside:avoid}
  .receipt-header .rcpt-name{line-height:1.25;overflow:visible;overflow-wrap:anywhere}
  .rcpt-58 .receipt-header .rcpt-name{font-size:125%!important}
  .receipt-qr{display:block;position:relative;clear:both;text-align:center;overflow:visible;break-inside:avoid;page-break-inside:avoid}
  .receipt-qr .qr{border:1px solid #333;padding:4px;background:#fff;box-sizing:content-box}
  @media print{
    html,body{overflow:visible!important}
    .rcpt-sheet{overflow:visible!important}
    #printArea .rcpt{box-sizing:border-box!important;border:1px solid #333!important;border-radius:2px!important;padding:10px!important;margin:0 auto!important;overflow:visible!important;break-inside:avoid;page-break-inside:avoid}
    #printArea .rcpt-80{width:calc(42ch + 22px)!important}
    #printArea .rcpt-58{width:calc(26ch + 14px)!important;padding:6px!important;line-height:1.35}
    #printArea .receipt-header,#printArea .receipt-qr,#printArea .inv-foot{overflow:visible!important;break-inside:avoid;page-break-inside:avoid}
    #printArea .rcpt .qr{border:1px solid #333!important;padding:4px!important;background:#fff!important;box-sizing:content-box!important}
  }`;
  document.head.appendChild(st);
}


/* =====================================================================
   UPDATE 16 — online store: payment-method switches • banner carousel • colourful catalogue
   (58 mm slip layout and the Previous-Due block live inside thermalHTML / invoiceHTML above)
   ===================================================================== */

/* ---------- payment methods the customer may use right now ---------- */
const SH_NOPAY = 'এই মুহূর্তে এই দোকানে অনলাইন অর্ডারের কোনো পেমেন্ট পদ্ধতি চালু নেই (ক্যাশ অন ডেলিভারি ও অনলাইন পেমেন্ট দুটোই বন্ধ)। অনুগ্রহ করে দোকানে সরাসরি যোগাযোগ করুন।';
const shPayOpts = st => ({ cod: st.codOn !== false, upi: st.onlinePayOn !== false && upiAccounts(st).length > 0 });
function shPmChoice() {                                                       // used by Place Order — the same rule is repeated in firestore.rules
  const o = shPayOpts(SH.st);
  if (!o.cod && !o.upi) throw new Error(SH_NOPAY);
  const want = document.querySelector('input[name=pm]:checked')?.value;
  return o.upi && (want === 'upi' || !o.cod) ? 'upi' : 'cod';
}
shPayBlock = function () {
  const st = SH.st, o = shPayOpts(st);
  if (!o.cod && !o.upi) return `<div class="rounded-lg border border-red-300 bg-red-50 p-3 text-sm font-semibold text-red-700">${SH_NOPAY}</div>`;
  if (!o.upi) return '<div class="text-xs text-slate-500">Payment: Cash / UPI on delivery or pickup.</div>';
  return `<div class="border rounded-lg p-2 space-y-2"><div class="text-xs font-semibold">Payment method</div>
    ${o.cod ? '<label class="flex items-center gap-2 text-sm"><input type="radio" name="pm" value="cod" checked onchange="A.shPm()"> 💵 Pay on delivery / pickup</label>' : ''}
    <label class="flex items-center gap-2 text-sm"><input type="radio" name="pm" value="upi" ${o.cod ? '' : 'checked'} onchange="A.shPm()"> 📲 Pay now by UPI</label><div id="co_upi" class="hidden space-y-2"></div></div>`;
};

/* ---------- admin: Store Banners card (Store Settings page) ---------- */
const BAN = { draft: null };
const banList = () => BAN.draft || (Array.isArray(S.settings.banners) ? S.settings.banners : []);
const banOn = () => BAN.on !== undefined ? BAN.on : S.settings.bannersOn !== false;
function banSync() {                                                         // copy what is typed in the card into the draft
  if (!document.getElementById('banBox')) return;
  const l = banList().map(x => ({ ...x }));
  l.forEach((x, i) => { const g = id => document.getElementById(id + i); if (!g('bn_h_')) return; x.h = g('bn_h_').value.trim().slice(0, 70); x.b = g('bn_b_').value.trim().slice(0, 30); x.c = g('bn_c_').value.trim().slice(0, 24); x.l = g('bn_l_').value.trim().slice(0, 300); x.on = g('bn_on_').checked; });
  BAN.draft = l; if (document.getElementById('bn_master')) BAN.on = chk('bn_master');
}
function banInner() {
  const l = banList();
  return `<div class="flex flex-wrap items-center justify-between gap-2 mb-1"><div class="font-semibold">🖼 Store Banners (customer shop)</div><label class="flex items-center gap-2 text-sm font-semibold"><input id="bn_master" type="checkbox" ${banOn() ? 'checked' : ''}> Show banners</label></div>
    <p class="text-xs text-slate-500 mb-3">সর্বোচ্চ ৪টি ব্যানার। ছবি না দিলে নিচের লেখাসহ রঙিন ডিফল্ট ব্যানার দেখাবে; একটিও ব্যানার না দিলে ডিফল্ট ব্যানার চলবে। Link-এ <b>https://…</b> লিংক অথবা <b>cat:ক্যাটাগরির নাম</b> দিতে পারেন (খালি রাখলে পণ্যের তালিকায় নিয়ে যাবে)।</p>
    <div class="space-y-3">${l.map((x, i) => `<div class="rounded-xl border p-3 bg-slate-50"><div class="grid md:grid-cols-[120px_1fr] gap-3">
      <div>${x.img ? `<img src="${esc(x.img)}" class="w-full h-20 object-cover rounded-lg border" alt="">` : '<div class="w-full h-20 rounded-lg border bg-gradient-to-r from-indigo-500 to-pink-500 flex items-center justify-center text-white text-xs">No image</div>'}<input type="file" accept="image/*" class="text-xs mt-1 w-full" onchange="A.banImg(${i},this)"></div>
      <div class="grid sm:grid-cols-2 gap-2"><div><label class="${LBL}">Headline</label><input id="bn_h_${i}" class="${IN}" maxlength="70" value="${esc(x.h || '')}"></div><div><label class="${LBL}">Offer badge (e.g. 30% OFF)</label><input id="bn_b_${i}" class="${IN}" maxlength="30" value="${esc(x.b || '')}"></div><div><label class="${LBL}">Button text</label><input id="bn_c_${i}" class="${IN}" maxlength="24" placeholder="এখনই কিনুন" value="${esc(x.c || '')}"></div><div><label class="${LBL}">Link (optional)</label><input id="bn_l_${i}" class="${IN}" maxlength="300" placeholder="https://… or cat:Kurti" value="${esc(x.l || '')}"></div></div></div>
      <div class="flex items-center justify-between mt-2"><label class="flex items-center gap-2 text-sm"><input id="bn_on_${i}" type="checkbox" ${x.on !== false ? 'checked' : ''}> Active</label><button class="${BR} !py-1" onclick="A.banDel(${i})">🗑 Remove</button></div></div>`).join('') || '<div class="text-sm text-slate-400">কোনো নিজস্ব ব্যানার নেই — ডিফল্ট ব্যানার দেখাচ্ছে।</div>'}</div>
    <div class="mt-3 flex flex-wrap justify-end gap-2">${l.length < 4 ? `<button class="${BG}" onclick="A.banAdd()">+ Add banner</button>` : ''}<button class="${BP}" onclick="A.banSave()">Save Banners</button></div>`;
}
const bannerSettingsCard = () => featOn('online') ? card(`<div id="banBox">${banInner()}</div>`, 'mb-4') : '';
const banRedraw = () => { const b = document.getElementById('banBox'); if (b) b.innerHTML = banInner(); };
A.banAdd = () => { banSync(); const l = banList().map(x => ({ ...x })); if (l.length >= 4) return toast('Maximum 4 banners', 'err'); l.push({ img: '', h: '', b: '', c: '', l: '', on: true }); BAN.draft = l; banRedraw(); };
A.banDel = i => { banSync(); const l = banList().map(x => ({ ...x })); l.splice(i, 1); BAN.draft = l; banRedraw(); };
A.banImg = (i, el) => run(async () => {
  const f = el.files && el.files[0]; if (!f) return;
  if (!/^image\/(jpeg|png|webp)$/i.test(f.type)) throw new Error('Banner must be a JPG, PNG or WEBP image');
  banSync(); const img = await compressImage(f, 1200, 120000);
  const l = banList().map(x => ({ ...x })); if (l[i]) l[i].img = img; BAN.draft = l; banRedraw();
});
A.banSave = () => run(async () => {
  banSync();
  const l = banList().slice(0, 4).map(x => ({ img: String(x.img || ''), h: String(x.h || ''), b: String(x.b || ''), c: String(x.c || ''), l: String(x.l || ''), on: x.on !== false }));
  l.forEach(x => { if (x.l && !/^https:\/\/[^\s]+$/i.test(x.l) && !/^cat:.{1,40}$/.test(x.l)) throw new Error('Link must start with https:// or be cat:CategoryName'); if (x.img && !/^data:image\/(jpeg|png|webp);base64,/.test(x.img)) throw new Error('Invalid banner image — upload it again'); });
  if (JSON.stringify(l).length > 520000) throw new Error('Banner images are too large in total — remove one or use smaller pictures');
  const on = BAN.on !== undefined ? BAN.on : S.settings.bannersOn !== false;
  await setDoc(sdoc('meta', 'settings'), { banners: l, bannersOn: on }, { merge: true });
  await setDoc(sdoc('store_public', 'settings'), { banners: l.filter(x => x.on), bannersOn: on }, { merge: true });
  Object.assign(S.settings, { banners: l, bannersOn: on }); BAN.draft = null; BAN.on = undefined; banRedraw();
  toast('Banners saved — customers will see them now');
});

/* ---------- customer shop: banner carousel ---------- */
const SHB = { i: 0, n: 0, t: null, x0: null };
const SH_DEF_BANNERS = st => [
  { h: st.storeName || 'Welcome', s: st.tagline || 'নতুন কালেকশন এসেছে', b: 'NEW', c: 'এখনই কিনুন', g: 'from-indigo-600 via-purple-600 to-pink-500' },
  { h: num(st.freeDelivery) > 0 ? 'ফ্রি ডেলিভারি ₹' + num(st.freeDelivery) + '+ অর্ডারে' : 'ঘরে বসে কেনাকাটা', s: 'দ্রুত হোম ডেলিভারি • সহজ রিটার্ন', b: 'OFFER', c: 'এখনই কিনুন', g: 'from-emerald-600 via-teal-600 to-sky-600' },
  { h: 'সেরা দামে সেরা পণ্য', s: 'পছন্দের ক্যাটাগরি বেছে নিন', b: 'BEST PRICE', c: 'এখনই কিনুন', g: 'from-orange-500 via-rose-500 to-fuchsia-600' }
];
function shBanList() {
  const st = SH.st; if (st.bannersOn === false) return [];
  const own = (Array.isArray(st.banners) ? st.banners : []).filter(x => x && x.on !== false && (x.img || x.h));
  return own.length ? own : SH_DEF_BANNERS(st);
}
function shBanHTML() {
  const l = shBanList(); SHB.n = l.length; if (!l.length) return '';
  if (SHB.i >= l.length) SHB.i = 0;
  const slide = (x, k) => `<div class="w-full shrink-0 relative h-full">${x.img ? `<img src="${esc(x.img)}" alt="" class="absolute inset-0 w-full h-full object-cover" ${k ? 'loading="lazy"' : ''}>` : `<div class="absolute inset-0 bg-gradient-to-br ${esc(x.g || 'from-indigo-600 via-purple-600 to-pink-500')}"></div>`}
    <div class="absolute inset-0 bg-gradient-to-r from-black/70 via-black/35 to-transparent"></div>
    <div class="relative h-full flex flex-col justify-center gap-1.5 sm:gap-2 px-5 sm:px-10 max-w-[85%] sm:max-w-[70%]">
      ${x.b ? `<span class="self-start bg-amber-400 text-slate-900 text-[11px] sm:text-sm font-extrabold px-2.5 py-0.5 rounded-full shadow">${esc(x.b)}</span>` : ''}
      ${x.h ? `<div class="text-white font-extrabold text-xl sm:text-3xl md:text-4xl leading-tight drop-shadow-lg">${esc(x.h)}</div>` : ''}
      ${x.s ? `<div class="text-white/90 text-xs sm:text-base drop-shadow">${esc(x.s)}</div>` : ''}
      <button class="self-start mt-1 bg-white text-slate-900 hover:bg-amber-300 active:scale-95 transition font-extrabold text-sm sm:text-base px-4 sm:px-6 py-1.5 sm:py-2.5 rounded-full shadow-lg" onclick="A.shBanCta(${k})">${esc(x.c || 'এখনই কিনুন')} →</button>
    </div></div>`;
  return `<section class="max-w-6xl mx-auto px-3 pt-3"><div id="shBan" class="relative overflow-hidden rounded-2xl shadow-md h-44 sm:h-60 md:h-80 bg-slate-200">
    <div id="shBanTr" class="flex h-full transition-transform duration-500 ease-out" style="transform:translateX(-${SHB.i * 100}%)">${l.map(slide).join('')}</div>
    ${l.length > 1 ? `<button aria-label="Previous" class="absolute left-2 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/85 hover:bg-white text-slate-900 font-bold shadow flex items-center justify-center" onclick="A.shBanPrev()">‹</button>
      <button aria-label="Next" class="absolute right-2 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/85 hover:bg-white text-slate-900 font-bold shadow flex items-center justify-center" onclick="A.shBanNext()">›</button>
      <div id="shBanDots" class="absolute bottom-2 left-0 right-0 flex justify-center gap-1.5">${l.map((x, k) => `<button aria-label="Slide ${k + 1}" class="h-2 rounded-full transition-all ${k === SHB.i ? 'w-6 bg-white' : 'w-2 bg-white/60'}" onclick="A.shBanGo(${k})"></button>`).join('')}</div>` : ''}</div></section>`;
}
function shBanGo(i) {
  const n = SHB.n; if (!n) return; SHB.i = ((i % n) + n) % n;
  const tr = document.getElementById('shBanTr'); if (tr) tr.style.transform = `translateX(-${SHB.i * 100}%)`;
  document.querySelectorAll('#shBanDots button').forEach((d, k) => { d.className = 'h-2 rounded-full transition-all ' + (k === SHB.i ? 'w-6 bg-white' : 'w-2 bg-white/60'); });
}
A.shBanGo = i => { shBanGo(i); shBanStart(); }; A.shBanNext = () => A.shBanGo(SHB.i + 1); A.shBanPrev = () => A.shBanGo(SHB.i - 1);
A.shBanCta = i => {
  const x = shBanList()[i] || {}, l = String(x.l || '');
  if (/^https:\/\//i.test(l)) { window.open(l, '_blank', 'noopener'); return; }
  if (/^cat:/.test(l)) A.shCat(l.slice(4));
  const g = document.getElementById('shGrid'); if (g) g.scrollIntoView({ behavior: 'smooth', block: 'start' });
};
function shBanStart() {
  clearInterval(SHB.t); SHB.t = null;
  const el = document.getElementById('shBan'); if (!el || SHB.n < 2) return;
  SHB.t = setInterval(() => { if (!document.hidden && document.getElementById('shBan')) shBanGo(SHB.i + 1); else if (!document.getElementById('shBan')) { clearInterval(SHB.t); SHB.t = null; } }, 4500);
  el.onmouseenter = () => { clearInterval(SHB.t); SHB.t = null; }; el.onmouseleave = () => shBanStart();
  el.ontouchstart = e => { SHB.x0 = e.touches[0].clientX; }; el.ontouchend = e => { if (SHB.x0 === null) return; const dx = e.changedTouches[0].clientX - SHB.x0; SHB.x0 = null; if (Math.abs(dx) > 40) A.shBanGo(SHB.i + (dx < 0 ? 1 : -1)); };
}

/* ---------- customer shop: colourful category pills + product cards ---------- */
const CAT_THEMES = [
  { off: 'bg-rose-50 text-rose-700 border-rose-300', on: 'bg-rose-600 text-white border-rose-600', card: 'from-rose-50 to-white border-rose-100' },
  { off: 'bg-sky-50 text-sky-800 border-sky-300', on: 'bg-sky-600 text-white border-sky-600', card: 'from-sky-50 to-white border-sky-100' },
  { off: 'bg-amber-50 text-amber-800 border-amber-300', on: 'bg-amber-600 text-white border-amber-600', card: 'from-amber-50 to-white border-amber-100' },
  { off: 'bg-emerald-50 text-emerald-800 border-emerald-300', on: 'bg-emerald-600 text-white border-emerald-600', card: 'from-emerald-50 to-white border-emerald-100' },
  { off: 'bg-violet-50 text-violet-700 border-violet-300', on: 'bg-violet-600 text-white border-violet-600', card: 'from-violet-50 to-white border-violet-100' },
  { off: 'bg-teal-50 text-teal-800 border-teal-300', on: 'bg-teal-600 text-white border-teal-600', card: 'from-teal-50 to-white border-teal-100' },
  { off: 'bg-orange-50 text-orange-800 border-orange-300', on: 'bg-orange-600 text-white border-orange-600', card: 'from-orange-50 to-white border-orange-100' },
  { off: 'bg-fuchsia-50 text-fuchsia-700 border-fuchsia-300', on: 'bg-fuchsia-600 text-white border-fuchsia-600', card: 'from-fuchsia-50 to-white border-fuchsia-100' }
];
const ALL_THEME = { off: 'bg-indigo-50 text-indigo-700 border-indigo-300', on: 'bg-indigo-600 text-white border-indigo-600', card: 'from-indigo-50 to-white border-indigo-100' };
const catTheme = c => { if (!c) return ALL_THEME; let h = 0; for (const ch of String(c)) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return CAT_THEMES[h % CAT_THEMES.length]; };


/* =====================================================================
   UPDATE 17 — 58 mm thermal slip: edge-to-edge frame, big high-contrast text, 5 selectable templates
   (80 mm keeps its monospace layout, A4 / A5 are untouched)
   Sizes follow the rule "never below 12 px": body 12 • items 12.5–13 • shop name 16–18 • FINAL PRICE 15.5 • QR 30–34 mm
   ===================================================================== */
const TPL_LIST = [['classic', 'Classic Framed Thermal (Default)'], ['bold', 'Modern Bold Boxed'], ['minimal', 'Minimalist Boutique Frame'], ['gst', 'GST Tax Invoice Pro'], ['express', 'Express Quick-Slip (Paper-Saving)']];
const BDR_LIST = [['solid', 'Solid Frame'], ['double', 'Double Frame'], ['dashed', 'Dashed Frame'], ['none', 'No Border']];
const W58_LIST = [['full', 'Full 58 mm (edge to edge)'], ['54', '54 mm (safe margin)'], ['48', '48 mm (printer-head width)']];
const tplOpts = () => ({
  tpl: TPL_LIST.some(x => x[0] === PS.tpl) ? PS.tpl : 'classic',
  bdr: BDR_LIST.some(x => x[0] === PS.bdr) ? PS.bdr : 'solid',
  w: W58_LIST.some(x => x[0] === PS.w58) ? PS.w58 : 'full'
});

function thermalTplHTML(s, o) {
  o = Object.assign({}, tplOpts(), o || {});
  const tpl = TPL_LIST.some(x => x[0] === o.tpl) ? o.tpl : 'classic', bdr = BDR_LIST.some(x => x[0] === o.bdr) ? o.bdr : 'solid', wd = W58_LIST.some(x => x[0] === o.w) ? o.w : 'full';
  const st = S.settings, V = VIEW, T = billTot(s), express = tpl === 'express', gst = tpl === 'gst';
  const rs = n => 'Rs. ' + num(n).toFixed(2), n2 = v => num(v).toFixed(2), net = l => Math.max(0, num(l.price) * l.qty - num(l.disc));
  const row = (a, b, cls) => `<div class="rf-row${cls ? ' ' + cls : ''}"><span class="l">${esc(a)}</span><span class="r">${esc(b)}</span></div>`;
  const txt = (t, cls) => `<div class="${cls || 'rf-c'}">${esc(t)}</div>`;
  const pay = s.payments || {}, chg = num(s.change), paid = num(pay.cash) + num(pay.upi) + num(pay.card), due = num(pay.due);
  const pdOn = prevOn(s), pd = pdOn ? r2(num(s.prevDue)) : 0, netDue = r2(pd + due);
  const nmPx = Math.min(18, Math.max(16, Math.round(17 * (num(PS.nameSize) || 100)) / 100));            // shop name: 16–18 px

  /* 1) shop block — in its own section, nothing below can overwrite it */
  const hl = [...hdrLines(), st.address, st.phone && 'Ph: ' + st.phone, st.gstin && 'GSTIN: ' + st.gstin].filter(x => x && !/thank\s*you/i.test(x));
  const head = `<div class="rf-sec rf-head">${gst ? '<div class="rf-title">TAX INVOICE</div>' : ''}${invName() ? `<div class="rf-name" style="font-size:${nmPx}px;text-align:${nameAl()}">${esc(invName())}</div>` : ''}${express ? (hl.length ? txt(hl.join(' • ')) : '') : hl.map(x => txt(x)).join('')}</div>`;

  /* 2) bill / customer */
  const cust = (s.customerName || 'Walk-in') + (s.customerPhone ? ' (' + s.customerPhone + ')' : '');
  const meta = `<div class="rf-sec">${express ? txt('Bill No: ' + s.no + ' • ' + rdate(s.ts), 'rf-t rf-b') : txt('Bill No: ' + s.no, 'rf-t rf-b') + txt('Date: ' + rdate(s.ts), 'rf-t')}${txt('Customer: ' + cust, 'rf-t')}${s.customerPin ? txt('PIN: ' + s.customerPin, 'rf-t') : ''}</div>`;

  /* 3) items: name on its own line(s), then  qty x rate ...... amount */
  const items = s.lines.map((l, i) => {
    const nm = `${i + 1}. ${l.name} (${lineLbl(l, itemOf(l))})`;
    const extra = [V.mrp && num(l.mrp) ? 'MRP ' + n2(l.mrp) : '', V.disc && num(l.disc) ? 'Disc ' + n2(l.disc) : '', num(l.free) ? '+' + l.free + ' free' : ''].filter(Boolean).join(' | ');
    const gx = gst ? [l.hsn ? 'HSN ' + l.hsn : '', num(l.gst) ? 'GST ' + num(l.gst) + '%' : ''].filter(Boolean).join(' | ') : '';
    return `<div class="rf-item"><div class="nm">${esc(nm)}</div>${row(l.qty + ' x ' + n2(l.price), n2(net(l)), 'rf-ia')}${extra ? `<div class="ex">${esc(extra)}</div>` : ''}${gx ? `<div class="ex">${esc(gx)}</div>` : ''}</div>`;
  }).join('');
  const itemsSec = `<div class="rf-sec"><div class="rf-row rf-b rf-ih"><span class="l">Item / Qty x Rate</span><span class="r">Amount</span></div>${items}</div>`;

  /* 4) totals */
  const tot = [row('Total Quantity', `${T.qty} pcs${T.free ? ' + ' + T.free + ' free' : ''}`), row('Total MRP', rs(T.mrp))];
  if (num(s.billDisc)) tot.push(row('Invoice Discount', '- ' + rs(s.billDisc)));
  if (num(s.exchAdj)) tot.push(row('Exchange / Return adj.', '- ' + rs(s.exchAdj)));
  if (num(s.delivery)) tot.push(row('Delivery', rs(s.delivery)));
  (s.charges || []).forEach(x => tot.push(row(x.name, rs(x.amt))));
  tot.push(row('Total Discount', rs(T.saved), 'rf-b'));
  const totSec = `<div class="rf-sec">${tot.join('')}</div>`;
  const finalSec = `<div class="rf-sec rf-finalbox"><div class="rf-row rf-final"><span class="l">FINAL PRICE</span><span class="r">${esc(rs(s.total))}</span></div></div>`;
  let taxSec = '';
  if (num(s.tax)) taxSec = `<div class="rf-sec">${gst ? row('Taxable Value', rs(r2(num(s.total) - num(s.tax)))) : ''}${row('GST included', rs(s.tax))}${gstSplit(s).map(([a, b]) => row((gst ? '' : '  ') + a, rs(b))).join('')}</div>`;

  /* 5) payment / change / due (previous-due snapshot block when the bill has one) */
  const pays = (num(pay.cash) ? row('Cash', rs(pay.cash)) : '') + (num(pay.upi) ? row('PhonePe / UPI', rs(pay.upi)) : '') + (num(pay.card) ? row('Card', rs(pay.card)) : '') + (chg > 0 ? row('Amount Received', rs(paid + chg)) + row('Change Returned', rs(chg)) : '');
  const dueBlock = pdOn
    ? row('Previous Due', rs(pd), pd > 0 ? 'rf-b' : '') + row('Current Bill', rs(s.total)) + row('Total Payable', rs(r2(pd + num(s.total))), 'rf-b') + row('Paid Amount', rs(paid), 'rf-b') + row('Net Due', rs(netDue), 'rf-b rf-net')
    : row('Total Paid', rs(paid), 'rf-b') + row('Due / Balance', rs(due), due > 0 ? 'rf-b' : '');
  const paySec = `<div class="rf-sec">${pays}${dueBlock}</div>`;
  const saveSec = T.saved > 0 ? `<div class="rf-sec rf-save">YOU SAVED ${esc(rs(T.saved))}</div>` : '';
  const bk = bankLines(), bankSec = bk.length ? `<div class="rf-sec">${txt('BANK DETAILS', 'rf-c rf-b')}${bk.map(x => txt(x, 'rf-t')).join('')}</div>` : '';

  /* 6) exchange policy • UPI QR (30–34 mm, whole printer dots) • thank-you */
  const fl = footLines(), q = billQR(s, { quick: true });
  let foot = '<div class="rf-sec rf-foot">' + fl.filter(x => !x.tail).map(x => txt(x.text)).join('');
  if (q) {
    const cap = (String(st.upiId || '').trim() || qrUploaded()) ? (netDue > 0 ? 'Scan to pay Rs. ' + netDue.toFixed(2) + ' (UPI)' : 'UPI / Quick Pay QR') : q.label;
    const qmm = q.n ? +(Math.max(5, Math.min(10, Math.floor(34 / ((q.n + 4) * 0.125)))) * (q.n + 4) * 0.125).toFixed(2) : 32;
    foot += `<div class="rf-qr"><div class="qr" style="width:${qmm}mm;margin:1.5mm auto;padding:3px;border:1px solid #000;background:#fff;box-sizing:content-box;image-rendering:pixelated">${q.png || q.svg}</div><div class="rf-c rf-b">${esc(cap)}</div></div>`;
  }
  foot += fl.filter(x => x.tail).map(x => txt(x.text, 'rf-c rf-b')).join('') + '</div>';

  const body = [head, meta, itemsSec, totSec, finalSec, taxSec, paySec, saveSec, bankSec, foot].join('');
  return `<div class="rcpt-sheet t58-sheet"><div class="t58 tpl-${tpl}"><div class="receipt-frame bdr-${bdr}" style="width:${wd === 'full' ? '100%' : wd + 'mm'};margin:0 auto">${body}</div></div><div class="rcpt-feed"></div></div>`;
}
A.tplPrev = () => { const el = document.getElementById('tplPrev'); if (el) el.innerHTML = thermalTplHTML(demoSale(), { tpl: val('ps_tpl'), bdr: val('ps_bdr'), w: val('ps_w58') }); };

{
  const st = document.createElement('style');
  st.textContent = `
  .t58-sheet{display:block;background:#fff}
  @media screen{.t58-sheet{width:58mm}}
  .t58{display:block;width:100%;background:#fff;color:#000;font-family:Arial,Helvetica,"Noto Sans Bengali","Noto Sans",sans-serif;font-weight:600;font-size:12px;line-height:1.3;font-variant-numeric:tabular-nums;-webkit-print-color-adjust:exact;print-color-adjust:exact}
  .t58 *{box-sizing:border-box;color:#000}
  .receipt-frame{box-sizing:border-box;width:100%;margin:0;border:1.5px solid #000;padding:1mm 1.5mm;border-collapse:collapse;background:#fff;overflow:visible}
  .receipt-frame.bdr-solid{border:1.5px solid #000}
  .receipt-frame.bdr-double{border:4px double #000}
  .receipt-frame.bdr-dashed{border:1.5px dashed #000}
  .receipt-frame.bdr-none{border:0}
  .rf-sec{margin:0 -1.5mm;padding:.8mm 1.5mm;border-top:1px solid #000;overflow:visible}      /* dividers run into the frame */
  .rf-sec:first-child{border-top:0}
  .bdr-none .rf-sec{border-top-style:dashed}
  .rf-name{font-weight:800;line-height:1.2;overflow-wrap:anywhere}
  .rf-c{text-align:center;font-size:12px;font-weight:600;overflow-wrap:anywhere}
  .rf-t{text-align:left;font-size:12px;font-weight:600;overflow-wrap:anywhere}
  .rf-b{font-weight:800}
  .rf-row{display:flex;justify-content:space-between;align-items:baseline;gap:4px;font-size:12px;font-weight:600}
  .rf-row .l{min-width:0;overflow-wrap:anywhere}
  .rf-row .r{white-space:nowrap;text-align:right;font-weight:700}
  .rf-item{padding:.3mm 0}
  .rf-item .nm{font-size:13px;font-weight:700;overflow-wrap:anywhere}
  .rf-item .rf-ia{font-size:12.5px;font-weight:600}
  .rf-item .rf-ia .r{font-weight:800}
  .rf-item .ex{font-size:12px;font-weight:600}
  .rf-final{font-size:15.5px;font-weight:800;line-height:1.25}
  .rf-final .r{font-weight:800}
  .rf-net{font-size:13px}
  .rf-save{text-align:center;font-size:13px;font-weight:800}
  .rf-title{text-align:center;font-size:13px;font-weight:800;letter-spacing:.08em;border:1px solid #000;margin:.4mm 0 .8mm;padding:.3mm 0}
  .rf-qr{text-align:center;break-inside:avoid;page-break-inside:avoid}
  .t58 .qr img{display:block;width:100%;height:auto;image-rendering:pixelated}
  /* template 2 — Modern Bold Boxed */
  .tpl-bold .receipt-frame{border-width:2.5px}
  .tpl-bold .rf-head{background:#000;margin:-1mm -1.5mm 0;padding:1.4mm 1.5mm}
  .tpl-bold .rf-head,.tpl-bold .rf-head *{color:#fff}
  .tpl-bold .rf-finalbox{background:#000;border-top:0}
  .tpl-bold .rf-finalbox,.tpl-bold .rf-finalbox *{color:#fff}
  .tpl-bold .rf-sec{border-top-width:2px}
  .tpl-bold .rf-head+.rf-sec{border-top:0}
  /* template 3 — Minimalist Boutique Frame */
  .tpl-minimal .rf-name{letter-spacing:.14em;text-transform:uppercase;font-weight:700}
  .tpl-minimal .rf-sec{border-top:1px dotted #000;padding:1.3mm 1.5mm}
  .tpl-minimal .rf-sec:first-child{border-top:0}
  .tpl-minimal .receipt-frame.bdr-solid{border-width:1px}
  .tpl-minimal .rf-item{padding:.8mm 0;border-bottom:1px dotted #000}
  .tpl-minimal .rf-item:last-child{border-bottom:0}
  /* template 4 — GST Tax Invoice Pro */
  .tpl-gst .rf-ih{border-bottom:1px solid #000;padding-bottom:.3mm;margin-bottom:.4mm}
  .tpl-gst .rf-item{border-bottom:1px dashed #000}
  .tpl-gst .rf-item:last-child{border-bottom:0}
  /* template 5 — Express Quick-Slip (paper saving) */
  .tpl-express{line-height:1.2}
  .tpl-express .rf-sec{padding:.4mm 1.5mm}
  .tpl-express .rf-item{padding:.1mm 0}
  .tpl-express .rf-item .nm{font-size:12.5px}
  @media print{
    html,body{overflow:visible!important}
    .t58-sheet{width:100%!important;overflow:visible!important}
    .t58 .rf-sec,.t58 .rf-item,.t58 .rf-row{break-inside:avoid;page-break-inside:avoid}
    .t58 .receipt-frame{overflow:visible!important}
    .t58 .tpl-bold,.tpl-bold .rf-head,.tpl-bold .rf-finalbox{-webkit-print-color-adjust:exact;print-color-adjust:exact}
  }`;
  document.head.appendChild(st);
}
const thermalNote = f => /^(58|80)$/.test(normPaper(f)) ? '<div class="text-xs rounded-lg bg-amber-50 border border-amber-200 text-amber-800 px-3 py-2 mb-2">🖨 Thermal printing: in the browser Print window set <b>Margins: None</b> and <b>Scale: 100%</b> (or Default) so the frame is not cut.</div>' : '';


/* =====================================================================
   UPDATE 18 — WhatsApp Cloud API (RAK-Books) + Credit Wallet + QR Linked
   যোগ হয়েছে বিদ্যমান wastore / whatsapp পেজের ভেতরে; পুরোনো manual/api
   মোড, template, outbox — কিছুই বদলায়নি।
   Backend: functions/whatsapp.js  (waAdmin / waSendBill / waBridge)
   ===================================================================== */
const WA_FN_BASE = 'https://rak-wa-bridge.onrender.com';
const WAX = { wallet: null, poll: null, connected: false, admStore: '', adm: null };
async function waFn(fn, body) {
  const t = await auth.currentUser.getIdToken();
  const r = await fetch(WA_FN_BASE + '/' + fn, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + t }, body: JSON.stringify(body) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok && !j.error) throw new Error('Server error ' + r.status);
  return j;
}
/* live wallet listener (owner/staff শুধু পড়তে পারে — rules-এ write বন্ধ) */
const _waStoreListen0 = waStoreListen;
waStoreListen = function () {
  _waStoreListen0();
  if (!S.user || S.user.isDelivery || !S.store) return;
  dunsubs.push(onSnapshot(sdoc('wa_wallet', 'main'), d => {
    WAX.wallet = d.exists() ? d.data() : { balance: 0, ratePerMsg: 1 };
    const e = $('#waxBal'); if (e) e.innerHTML = waxBalHTML();
  }, e => console.warn('wa_wallet', e.message)));
};
function waxBalHTML() {
  const w = WAX.wallet || { balance: 0, ratePerMsg: 1 }, rate = num(w.ratePerMsg) || 1;
  const low = num(w.balance) < rate * 10;
  return `WhatsApp ব্যালেন্স: <b>${money(w.balance)}</b> <span class="text-xs text-slate-500">(প্রতি মেসেজ ${money(rate)})</span>` +
    (low ? ' <span class="text-red-600 font-bold">⚠ Low Balance — Admin-এর কাছ থেকে রিচার্জ করুন</span>' : '');
}
/* ---- দোকানদারের কার্ড (wastore পেজের নিচে যোগ হয়) ---- */
function waxStoreCard() {
  const c = WS.cfg || {}, mode = c.whatsapp_mode || 'manual', approved = !!(S.store && S.store.waCloudApproved);
  const disc = c.sessionStatus === 'disconnected' && mode === 'qr_linked';
  return card(`<div class="font-semibold mb-1">☁ RAK-Books WhatsApp (Cloud API / QR Linked)</div>
  ${disc ? '<div class="bg-red-50 border border-red-200 text-red-700 rounded-lg p-2 text-sm mb-2 font-semibold">⚠ WhatsApp ডিসকানেক্ট হয়েছে — Reconnect WhatsApp করুন (নিচে qr_linked বেছে আবার Connect করুন)</div>' : ''}
  <div class="grid md:grid-cols-2 gap-3">
    <div><label class="${LBL}">মাধ্যম (whatsapp_mode)</label>
      <select id="wax_mode" class="${IN}" onchange="A.waxMode()">
        <option value="manual" ${mode === 'manual' ? 'selected' : ''}>Off / Manual Only</option>
        <option value="cloud_api" ${mode === 'cloud_api' ? 'selected' : ''} ${approved ? '' : 'disabled'}>RAK-Books Cloud API ${approved ? '' : '🔒'}</option>
        <option value="qr_linked" ${mode === 'qr_linked' ? 'selected' : ''}>Personal WhatsApp QR Linked (Beta)</option>
      </select>
      ${approved ? '' : '<div class="text-xs text-amber-700 mt-1">🔒 Cloud API চালু করতে Admin-এর সাথে যোগাযোগ করুন (Contact Admin)</div>'}</div>
    <div class="flex items-end"><label class="flex items-center gap-2 text-sm font-semibold"><input id="wax_auto" type="checkbox" ${c.auto_send ? 'checked' : ''}> Auto-Send (বিল সেভ হলেই মেসেজ যাবে)</label></div>
  </div>
  <div id="waxBal" class="mt-3 text-sm">${waxBalHTML()}</div>
  <div id="wax_qr" class="${mode === 'qr_linked' ? '' : 'hidden'} mt-3 border-t pt-3">
    <div class="bg-amber-50 border border-amber-200 rounded-lg p-3 text-sm text-amber-800">⚠ <b>সতর্কবার্তা:</b> নিজের নম্বর QR দিয়ে লিংক করলে নম্বর ব্যান/ব্লক, সেশন কাটা বা মেসেজ ডেলিভারি ফেল হতে পারে। এই ঝুঁকি আপনার নিজের।
      <label class="flex items-center gap-2 mt-2 font-semibold"><input id="wax_consent" type="checkbox" onchange="A.waxConsent()"> আমি বুঝেছি ও সম্মত আছি</label></div>
    <div id="wax_phone_row" class="hidden mt-3">
      <div class="flex flex-wrap gap-2 items-end"><div class="flex-1 min-w-[200px]"><label class="${LBL}">ফোন নম্বর (country code সহ)</label>
      <input id="wax_phone" class="${IN}" placeholder="+91XXXXXXXXXX" value="${esc(c.linkedPhone || '')}"></div>
      <button class="${BGR}" onclick="A.waxConnect()">Connect</button></div>
      <div id="wax_status" class="text-sm mt-2">${c.sessionStatus === 'connected' ? '✅ <b class="text-emerald-600">Connected</b> (' + esc(c.linkedPhone || '') + ')' : ''}</div>
      <img id="wax_qrimg" class="hidden mt-2" style="width:240px;height:240px" alt="QR">
    </div>
  </div>
  <div class="flex gap-2 mt-3"><button id="wax_save" class="${BP}" onclick="A.waxSave()" ${mode === 'qr_linked' && c.sessionStatus !== 'connected' ? 'disabled style="opacity:.5"' : ''}>💾 Save</button><span id="wax_msg" class="text-sm self-center"></span></div>`, 'mb-4');
}
A.waxMode = () => {
  const m = val('wax_mode');
  $('#wax_qr').classList.toggle('hidden', m !== 'qr_linked');
  const b = $('#wax_save'); const lock = m === 'qr_linked' && !WAX.connected && (WS.cfg || {}).sessionStatus !== 'connected';
  b.disabled = lock; b.style.opacity = lock ? '.5' : '';
};
A.waxConsent = () => { $('#wax_phone_row').classList.toggle('hidden', !chk('wax_consent')); };
A.waxConnect = () => run(async () => {
  if (!chk('wax_consent')) throw new Error('আগে সম্মতির টিক দিন');
  const phone = val('wax_phone').replace(/\D/g, '');
  if (phone.length < 12) throw new Error('Country code সহ নম্বর দিন (+91…)');
  $('#wax_status').textContent = '⏳ QR তৈরি হচ্ছে…';
  const r = await waFn('waBridge', { storeId: SID, action: 'connect', phone });
  if (!r.ok) throw new Error(r.error || 'Bridge-এ সংযোগ হয়নি');
  clearInterval(WAX.poll);
  WAX.poll = setInterval(async () => {
    try {
      const s = await waFn('waBridge', { storeId: SID, action: 'status' });
      if (s.status === 'qr' && s.qr) { const im = $('#wax_qrimg'); if (im) { im.src = s.qr; im.classList.remove('hidden'); } const st = $('#wax_status'); if (st) st.textContent = 'স্ক্যান করার অপেক্ষায়… (ফোনে WhatsApp → Linked Devices → Link a device)'; }
      if (s.status === 'qr_expired') { clearInterval(WAX.poll); const im = $('#wax_qrimg'); if (im) im.classList.add('hidden'); const st = $('#wax_status'); if (st) st.innerHTML = 'QR Expired — <button class="' + BG + '" onclick="A.waxConnect()">আবার চেষ্টা করুন</button>'; }
      if (s.status === 'connected') { clearInterval(WAX.poll); WAX.connected = true; const im = $('#wax_qrimg'); if (im) im.classList.add('hidden'); const st = $('#wax_status'); if (st) st.innerHTML = '✅ <b class="text-emerald-600">Connected</b>'; A.waxMode(); }
      if (s.status === 'logged_out' || s.status === 'disconnected') { clearInterval(WAX.poll); const st = $('#wax_status'); if (st) st.innerHTML = '<span class="text-red-600 font-semibold">ডিসকানেক্ট হয়েছে — Reconnect WhatsApp করুন</span>'; }
    } catch (e) { console.warn(e); }
  }, 2500);
});
A.waxSave = () => run(async () => {
  if (!isOwner()) throw new Error('শুধু দোকানের মালিক বদলাতে পারবেন');
  const mode = val('wax_mode');
  await setDoc(sdoc('wa_config', 'main'), {
    whatsapp_mode: mode, auto_send: chk('wax_auto'),
    linkedPhone: mode === 'qr_linked' ? val('wax_phone').replace(/\D/g, '') : ((WS.cfg || {}).linkedPhone || ''),
    sessionStatus: mode === 'qr_linked' ? 'connected' : ((WS.cfg || {}).sessionStatus || ''),
    updatedAt: Date.now()
  }, { merge: true });
  $('#wax_msg').textContent = '✅ সেভ হয়েছে'; toast('WhatsApp মাধ্যম সেভ হয়েছে');
});
/* ---- বিল সেভের পর Auto-Send (duplicate backend-এ আটকায়: wa_sends/{saleId}) ---- */
async function waxAutoBill(s) {
  try {
    const c = WS.cfg || {};
    if (!c.auto_send || !c.whatsapp_mode || c.whatsapp_mode === 'manual') return;
    const ph = s.customerPhone || ''; if (ph.replace(/\D/g, '').length < 10) return;
    let link = ''; try { link = await receiptLink(s); } catch (e) { }
    const r = await waFn('waSendBill', { storeId: SID, billId: s.id, phone: ph, text: billWaText(s, link), templateParams: [s.customerName || 'Customer', s.no, money(s.total)] });
    if (r.ok && !r.skipped) toast('বিল WhatsApp-এ পাঠানো হয়েছে ✅');
    else if (r.error === 'LOW_BALANCE') toast('WhatsApp ব্যালেন্স শেষ — Auto-send বন্ধ, রিচার্জ করুন', 'err');
    else if (r.error) toast('WhatsApp পাঠানো যায়নি: ' + r.error, 'err');
  } catch (e) { console.warn('waxAutoBill', e.message); }
}
const _posCheckout0 = A.posCheckout;
A.posCheckout = async () => {
  const before = LAST.sale && LAST.sale.id;
  await _posCheckout0();
  if (LAST.sale && LAST.sale.id !== before) waxAutoBill(LAST.sale);
};
/* ---- Super Admin কার্ড (whatsapp পেজের নিচে) ---- */
function waxAdminCard() {
  const stores = S.stores || [];
  if (!WAX.admStore && stores.length) WAX.admStore = stores[0].id;
  return card(`<div class="font-semibold mb-1">☁ RAK-Books Cloud API — Wallet ও অনুমোদন (Super Admin)</div>
  <div class="text-xs text-slate-500 mb-3">Meta Access Token এখানে নয় — Firebase Secret Manager-এ থাকে (<code>WA_ACCESS_TOKEN</code>), দোকানদার কখনো দেখতে পায় না। নিচে শুধু Phone Number ID ও template-এর নাম।</div>
  <div class="grid md:grid-cols-3 gap-3">
    <div><label class="${LBL}">Phone Number ID</label><input id="wax_pid" class="${IN}" placeholder="Meta Phone Number ID"></div>
    <div><label class="${LBL}">Template নাম</label><input id="wax_tpl" class="${IN}" value="bill_receipt"></div>
    <div><label class="${LBL}">Template ভাষা</label><input id="wax_lang" class="${IN}" value="bn"></div>
  </div>
  <button class="${BG} mt-2" onclick="A.waxMetaSave()">Phone Number ID সেভ</button>
  <div class="border-t mt-4 pt-3 grid md:grid-cols-2 gap-3">
    <div><label class="${LBL}">দোকান বাছুন</label><select id="wax_store" class="${IN}" onchange="A.waxAdmLoad()">${stores.map(s => `<option value="${esc(s.id)}" ${s.id === WAX.admStore ? 'selected' : ''}>${esc(s.storeName)} (${esc(s.id)})</option>`).join('')}</select></div>
    <div class="flex items-end"><label class="flex items-center gap-2 text-sm font-semibold"><input id="wax_appr" type="checkbox" onchange="A.waxApprove()"> এই দোকানের Cloud API চালু (approval)</label></div>
    <div><label class="${LBL}">প্রতি মেসেজের রেট ₹</label><div class="flex gap-1"><input id="wax_rate" type="number" step="0.01" class="${IN}"><button class="${BG}" onclick="A.waxRate()">সেভ</button></div></div>
    <div><label class="${LBL}">Recharge ₹</label><div class="flex gap-1"><input id="wax_amt" type="number" class="${IN}"><button class="${BGR}" onclick="A.waxRecharge()">+ Add Credit / Recharge</button></div></div>
  </div>
  <div id="wax_adm" class="text-sm mt-3">লোড হচ্ছে…</div>`, 'mb-4');
}
A.waxMetaSave = () => run(async () => {
  if (!S.isSuper) throw new Error('Super Admin only');
  await setDoc(doc(db, 'admin_config', 'wa_cloud'), { phoneNumberId: val('wax_pid').trim(), templateName: val('wax_tpl').trim() || 'bill_receipt', templateLang: val('wax_lang').trim() || 'bn', updatedAt: Date.now() }, { merge: true });
  toast('সেভ হয়েছে');
});
A.waxAdmLoad = () => run(async () => {
  WAX.admStore = val('wax_store') || WAX.admStore; if (!WAX.admStore) return;
  const r = await waFn('waAdmin', { action: 'getWallet', storeId: WAX.admStore });
  if (!r.ok) throw new Error(r.error || 'লোড হয়নি');
  WAX.adm = r;
  const ap = $('#wax_appr'); if (ap) ap.checked = !!r.approved;
  const rt = $('#wax_rate'); if (rt) rt.value = r.wallet.ratePerMsg ?? 1;
  const box = $('#wax_adm');
  if (box) box.innerHTML = `লাইভ ব্যালেন্স: <b>${money(r.wallet.balance)}</b><div class="font-semibold mt-2 mb-1">Ledger (সর্বশেষ ৫০)</div>` +
    ((r.ledger || []).length ? r.ledger.map(l => `<div class="flex justify-between border-b py-1 text-xs"><span>${fdt(l.ts)} — ${l.type === 'recharge' ? '➕ Recharge' : '➖ মেসেজ'}${l.billId ? ' (বিল ' + esc(l.billId) + ')' : ''}${l.note ? ' ' + esc(l.note) : ''}</span><span><b>${money(l.amount)}</b> → ${money(l.balanceAfter)}</span></div>`).join('') : '<div class="text-slate-400 text-xs">এখনো কোনো লেনদেন নেই</div>');
});
A.waxApprove = () => run(async () => { const r = await waFn('waAdmin', { action: 'setApproval', storeId: WAX.admStore, approved: chk('wax_appr') }); if (!r.ok) throw new Error(r.error); toast('Approval সেভ হয়েছে'); });
A.waxRate = () => run(async () => { const r = await waFn('waAdmin', { action: 'setRate', storeId: WAX.admStore, rate: num(val('wax_rate')) }); if (!r.ok) throw new Error(r.error); toast('Rate সেভ হয়েছে'); A.waxAdmLoad(); });
A.waxRecharge = () => run(async () => { const r = await waFn('waAdmin', { action: 'recharge', storeId: WAX.admStore, amount: num(val('wax_amt')) }); if (!r.ok) throw new Error(r.error); toast('Recharge হয়েছে — ব্যালেন্স ' + money(r.balance)); A.waxAdmLoad(); });
/* ---- পেজ দুটোতে কার্ড জুড়ে দেওয়া (আসল পেজ অপরিবর্তিত) ---- */
const _wastore0 = PAGES.wastore;
PAGES.wastore = () => { const r = _wastore0(); if (!featOn('whatsapp')) return r; return { html: r.html + waxStoreCard(), after: () => { if (r.after) r.after(); } }; };
const _waAdminPage0 = PAGES.whatsapp;
PAGES.whatsapp = () => { const r = _waAdminPage0(); return { html: r.html + waxAdminCard(), after: () => { if (r.after) r.after(); A.waxAdmLoad(); } }; };


/* ===================== 23. BOOT — MUST STAY THE LAST LINES OF THIS FILE =====================
   Everything above (including later "UPDATE" blocks) is initialised before anything runs.
   (A boot placed earlier crashed the online store with "Cannot access … before initialization".) */
/* public (non-secret) config: relay URL + automation switches, payment / support details */
onSnapshot(doc(db, 'public_config', 'whatsapp'), d => { S.waPub = d.exists() ? d.data() : {}; if (!S.user && $('#lgForm') && S.loginMode !== 'p' && !val('lgId') && !val('lgPw')) renderLogin(); }, () => { });
onSnapshot(doc(db, 'public_config', 'system'), d => { if (!d.exists()) return; const x = d.data(); Object.assign(PAYMENT, { supportPhone: x.supportPhone || '', supportWhatsapp: x.supportWhatsapp || '', upiId: x.upiId || '', qrImage: x.qrImage || '', bankInfo: x.bankInfo || '' }); if (num(x.remindDays) > 0) REMIND_DAYS = num(x.remindDays); }, () => { });
if (view === 'shop') startShop(); else if (view === 'receipt') startReceipt(); else { onAuthStateChanged(auth, handleUser); }

/* ===== v1.1.7: QR connect debug + due reminder + shop logo ===== */
waFn = async function(fn, body){
  if(!auth.currentUser) throw new Error('401 Login session নেই — আবার login করুন');
  const tok = await auth.currentUser.getIdToken();
  const ctl = new AbortController(); const to = setTimeout(()=>ctl.abort(), 60000);
  let r; try{ r = await fetch(WA_FN_BASE+'/'+fn,{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+tok},body:JSON.stringify(body),signal:ctl.signal}); }
  catch(e){ clearTimeout(to); throw new Error(e.name==='AbortError' ? 'Timeout: server 60 সেকেন্ডে উত্তর দেয়নি (Render ঘুম থেকে উঠতে সময় লাগতে পারে) — Retry চাপুন' : 'Network/CORS error: '+e.message); }
  clearTimeout(to);
  const j = await r.json().catch(()=>({}));
  if(!r.ok) throw new Error(r.status+' '+(j.error||r.statusText||'Server error'));
  return j;
};
A.waxConnect = () => run(async () => {
  if(!chk('wax_consent')) throw new Error('আগে সম্মতির টিক দিন');
  let phone = val('wax_phone').replace(/\D/g,''); if(phone.length===10) phone='91'+phone;
  if(phone.length<12) throw new Error('Country code সহ নম্বর দিন (+91…)');
  const st=$('#wax_status'); const show=(html)=>{const e=$('#wax_status'); if(e)e.innerHTML=html;};
  show('⏳ পুরোনো session পরিষ্কার করে QR তৈরি হচ্ছে… (প্রথমবার ১ মিনিট পর্যন্ত লাগতে পারে)');
  try{ await waFn('waBridge',{storeId:SID,action:'disconnect',phone}); }catch(e){ console.warn('reset',e.message); }
  let r; try{ r = await waFn('waBridge',{storeId:SID,action:'connect',phone}); }
  catch(e){ show('<span class="text-red-600 font-semibold">❌ '+esc(e.message)+'</span> <button class="'+BG+'" onclick="A.waxConnect()">Retry</button>'); return; }
  if(r && r.ok===false){ show('<span class="text-red-600 font-semibold">❌ '+esc(r.error||'Bridge error')+'</span> <button class="'+BG+'" onclick="A.waxConnect()">Retry</button>'); return; }
  clearInterval(WAX.poll); let fails=0;
  const pollOnce = async () => { try{
      const s = await waFn('waBridge',{storeId:SID,action:'status'}); fails=0;
      if(s.qr){ const im=$('#wax_qrimg'); if(im){im.src=s.qr;im.classList.remove('hidden');} show('📷 স্ক্যান করুন: ফোনে WhatsApp → Linked Devices → Link a device'+(s.pairingCode?'<br>Pairing code: <b class="text-lg tracking-widest">'+esc(s.pairingCode)+'</b>':'')); }
      else if(s.status==='connected'){ clearInterval(WAX.poll); WAX.connected=true; const im=$('#wax_qrimg'); if(im)im.classList.add('hidden'); show('✅ <span class="bg-emerald-600 text-white px-2 py-0.5 rounded-full font-bold">Connected</span> '+esc(phone)); A.waxMode(); }
      else if(s.status==='qr_expired'||s.status==='logged_out'||s.status==='disconnected'){ clearInterval(WAX.poll); show('<span class="text-red-600 font-semibold">QR expired/disconnected</span> <button class="'+BG+'" onclick="A.waxConnect()">Retry</button>'); }
      else show('⏳ অপেক্ষা করুন… status: '+esc(s.status||'starting')+(s.waitingSec?' ('+s.waitingSec+'s)':'')+(s.pairingCode?'<br>Pairing code: <b class="text-lg tracking-widest">'+esc(s.pairingCode)+'</b><br>ফোনে WhatsApp → Linked Devices → Link with phone number instead':'')+(s.lastError?'<br><span class="text-red-600">'+esc(s.lastError)+'</span>':''));
    }catch(e){ if(++fails>=3){ clearInterval(WAX.poll); show('<span class="text-red-600 font-semibold">❌ '+esc(e.message)+'</span> <button class="'+BG+'" onclick="A.waxConnect()">Retry</button>'); } }
  };
  pollOnce(); WAX.poll=setInterval(pollOnce,2500);
});
A.waReminder = id => run(async () => {
  const c=(S.customers||[]).find(x=>x.id===id); if(!c||num(c.due)<=0) throw new Error('বকেয়া নেই');
  const key=id+'_'+today(); const ref=sdoc('wa_reminders',key);
  const prev=await getDoc(ref).catch(()=>null);
  if(prev&&prev.exists()&&prev.data().status==='sent') throw new Error('আজ ইতিমধ্যে reminder পাঠানো হয়েছে ('+esc(prev.data().date||today())+')');
  const sale=(S.sales||[]).filter(s=>s.customerId===id||s.customerPhone===c.phone).sort((a,b)=>num(b.ts||b.createdAt)-num(a.ts||a.createdAt))[0]||{};
  const upi=S.settings.upiId?('\nUPI: '+S.settings.upiId):'';
  const text='নমস্কার '+c.name+',\n'+S.settings.storeName+' থেকে পেমেন্ট রিমাইন্ডার।\nইনভয়েস: '+(sale.no||'-')+'\nবকেয়া: '+money(c.due)+(sale.dueDate?'\nDue date: '+sale.dueDate:'')+upi+'\nঅনুগ্রহ করে পেমেন্ট করে দিন। ধন্যবাদ।';
  let status='failed', err='';
  try{ const r=await waFn('waSendBill',{storeId:SID,billId:'reminder-'+key,phone:c.phone,text,templateParams:[c.name,sale.no||'-',money(c.due)]});
    if(r.ok&&!r.skipped) status='sent'; else err=r.error||'skipped';
  }catch(e){ err=e.message; }
  await setDoc(ref,{customerId:id,phone:c.phone,amount:num(c.due),invoice:sale.no||'',status,error:err,date:today(),ts:Date.now()},{merge:true}).catch(()=>{});
  if(status==='sent') toast('WhatsApp Reminder পাঠানো হয়েছে ✅');
  else { toast('Cloud API যায়নি: '+err+' — wa.me খুলছি','err'); window.open(wa(c.phone,text),'_blank'); }
});
const _banner0 = bannerSettingsCard;
bannerSettingsCard = function(){
  const lg=S.settings.shopLogo||'';
  return card(`<div class="font-semibold mb-2">🏬 দোকানের নিজের লোগো (অনলাইন স্টোরে দেখাবে)</div>
  <div class="flex items-center gap-3">${lg?`<img src="${esc(lg)}" class="w-14 h-14 rounded-xl object-cover" onerror="this.style.display='none'">`:'<div class="w-14 h-14 rounded-xl bg-slate-100 flex items-center justify-center text-2xl">🏬</div>'}
  <div><input type="file" accept="image/*" onchange="A.shopLogoUp(this)"><div class="text-xs text-slate-500 mt-1">ছবি বাছলেই সেভ হয়ে অনলাইন স্টোরের উপরে দেখাবে</div></div></div>`,'mb-4') + _banner0();
};
A.shopLogoUp = inp => run(async () => {
  const f=inp.files&&inp.files[0]; if(!f) return;
  const img=new Image(); img.src=URL.createObjectURL(f); await img.decode();
  const cv=document.createElement('canvas'); const sc=Math.min(1,256/Math.max(img.width,img.height));
  cv.width=Math.round(img.width*sc); cv.height=Math.round(img.height*sc);
  cv.getContext('2d').drawImage(img,0,0,cv.width,cv.height);
  const data=cv.toDataURL('image/png'); const ts=Date.now();
  await setDoc(sdoc('meta','settings'),{shopLogo:data,logoTs:ts},{merge:true});
  await setDoc(sdoc('store_public','settings'),{shopLogo:data,logoTs:ts},{merge:true});
  S.settings.shopLogo=data; toast('দোকানের লোগো সেভ হয়েছে ✅ অনলাইন স্টোরে দেখাবে'); render();
});

/* ===== v1.1.8: Super Admin template name/lang load + safe save ===== */
const _waxAdminCard0 = waxAdminCard;
waxAdminCard = function(){
  const html=_waxAdminCard0();
  setTimeout(async()=>{ try{
    const d=await getDoc(doc(db,'admin_config','wa_cloud'));
    if(d.exists()){ const c=d.data();
      const p=$('#wax_pid'), tn=$('#wax_tpl'), tl=$('#wax_lang');
      if(p&&c.phoneNumberId) p.value=c.phoneNumberId;
      if(tn&&c.templateName) tn.value=c.templateName;
      if(tl&&c.templateLang) tl.value=c.templateLang;
    }
  }catch(e){ console.warn('wa_cloud load',e.message); } },300);
  return html;
};
A.waxMetaSave = () => run(async () => {
  if(!S.isSuper) throw new Error('Super Admin only');
  const data={ templateName: val('wax_tpl').trim()||'bill_receipt', templateLang: val('wax_lang').trim()||'en', updatedAt: Date.now() };
  const pid=val('wax_pid').trim(); if(pid) data.phoneNumberId=pid;
  await setDoc(doc(db,'admin_config','wa_cloud'),data,{merge:true});
  toast('সেভ হয়েছে: '+data.templateName+' / '+data.templateLang);
});

/* ===== v1.1.9: admin fields survive re-render + QR waiting diagnostics ===== */
document.addEventListener('input',e=>{ if(['wax_pid','wax_tpl','wax_lang','wax_phone'].includes(e.target.id)) sessionStorage.setItem('rak_'+e.target.id,e.target.value); });
const _waxAdminCard1=waxAdminCard;
waxAdminCard=function(){ const html=_waxAdminCard1();
  setTimeout(()=>{ ['wax_pid','wax_tpl','wax_lang'].forEach(id=>{ const e=$('#'+id),v=sessionStorage.getItem('rak_'+id); if(e&&v) e.value=v; }); },50);
  return html; };
const _waxMetaSave1=A.waxMetaSave;
A.waxMetaSave=()=>run(async()=>{ await _waxMetaSave1();
  ['wax_pid','wax_tpl','wax_lang'].forEach(id=>{ const e=$('#'+id); if(e) sessionStorage.setItem('rak_'+id,e.value); });
  const d=await getDoc(doc(db,'admin_config','wa_cloud'));
  if(d.exists()) toast('যাচাই: সেভ আছে '+d.data().templateName+' / '+d.data().templateLang);
});

/* ===== v1.2.0: template save button beside lang + per-customer feature control ===== */
const _waxAdminCard2=waxAdminCard;
waxAdminCard=function(){
  let html=_waxAdminCard2();
  html=html.replace('<input id="wax_lang" class="'+IN+'" value="bn">',
   '<div class="flex gap-1"><input id="wax_lang" class="'+IN+'" value="bn"><button class="'+BGR+' whitespace-nowrap" onclick="A.waxMetaSave()">💾 সেভ</button></div>');
  html+=card(`<div class="font-semibold mb-1">🎛 কাস্টমার অনুযায়ী আপডেট / ফিচার কন্ট্রোল (Super Admin)</div>
  <div class="text-xs text-slate-500 mb-2">উপরে দোকান বাছুন, তারপর কোন কোন ফিচার ওই কাস্টমার পাবে টিক দিন। সেভ করলেই ওই দোকানে চালু/বন্ধ হয়ে যাবে।</div>
  <div id="wax_feats" class="grid md:grid-cols-3 gap-2 text-sm">লোড হচ্ছে…</div>
  <button class="${BP} mt-3" onclick="A.waxFeatSave()">💾 ফিচার সেভ</button>`,'mb-4');
  setTimeout(()=>A.waxFeatLoad(),400);
  return html;
};
A.waxFeatLoad=()=>{ const box=$('#wax_feats'); if(!box) return;
  const st=(S.stores||[]).find(x=>x.id===(val('wax_store')||WAX.admStore))||{};
  const f=st.features||{};
  box.innerHTML=FEATURES.map(([k,label])=>`<label class="flex items-center gap-2 border rounded-lg p-2"><input type="checkbox" id="wf_${k}" ${f[k]?'checked':''}> ${esc(label)}</label>`).join('');
};
const _waxAdmLoad2=A.waxAdmLoad;
A.waxAdmLoad=async()=>{ await _waxAdmLoad2(); A.waxFeatLoad(); };
A.waxFeatSave=()=>run(async()=>{
  if(!S.isSuper) throw new Error('Super Admin only');
  const sid=val('wax_store')||WAX.admStore; if(!sid) throw new Error('আগে দোকান বাছুন');
  const features={}; FEATURES.forEach(([k])=>features[k]=chk('wf_'+k));
  await updateDoc(doc(db,'stores',sid),{features});
  try{ await setDoc(doc(db,'store_directory',sid),{...dirFlags(features)},{merge:true}); }catch(e){}
  const st=(S.stores||[]).find(x=>x.id===sid); if(st) st.features=features;
  toast('ফিচার সেভ হয়েছে ✅ ওই কাস্টমারের পেজে এখনই বদলে যাবে');
});

/* ===== v1.3.0: payment previews / wholesale store / POS modes / password reset ===== */
const printSizeGet=()=>localStorage.getItem('printSize_'+SID)||'80mm';
A.printSizeSet=v=>{localStorage.setItem('printSize_'+SID,v); toast('Print size default: '+v);};
const printSizeSel=()=>`<select class="${IN} !w-auto" onchange="A.printSizeSet(this.value)">${['58mm','80mm','A5','A4'].map(s=>`<option ${printSizeGet()===s?'selected':''}>${s}</option>`).join('')}</select>`;
function payPreview(kind,p){ // kind cust|sup kept separate by callers
  const paid=p.mode==='Paid'||num(p.remain)<=0;
  const title=kind==='cust'?'Customer Payment Receipt':'Supplier Payment Voucher';
  const no=(kind==='cust'?'CPR-':'SPV-')+Date.now().toString().slice(-8);
  window._payDoc={kind,p,no,title,paid};
  modal(title+' Preview',`<div id="payDoc" class="relative border rounded-xl p-4 bg-white">
    ${paid?'<div style="position:absolute;right:14px;top:44%;transform:rotate(-14deg);border:4px solid #15803d;color:#15803d;font-weight:900;font-size:34px;padding:2px 18px;border-radius:8px;letter-spacing:3px;print-color-adjust:exact;-webkit-print-color-adjust:exact">PAID</div>':''}
    <div class="text-center"><b class="text-lg">${esc(S.settings.storeName)}</b><div class="text-xs text-slate-500">${esc(S.settings.address||'')} ${esc(S.settings.phone||'')}</div>
    <div class="font-bold mt-1">${title}</div><div class="text-xs">${no} • ${new Date().toLocaleString('en-IN')}</div></div>
    <div class="mt-3 space-y-1 text-sm">
    <div>${kind==='cust'?'Customer':'Supplier'}: <b>${esc(p.name)}</b> ${esc(p.phone||'')}</div>
    <div>আগের বকেয়া: <b>${money(p.prev)}</b></div>
    <div>${kind==='cust'?'আজকের জমা':'আজকের পেমেন্ট'}: <b>${money(p.amount)}</b> (${esc(p.mode)})</div>
    <div>নতুন অবশিষ্ট বকেয়া: <b class="${num(p.remain)>0?'text-red-600':'text-emerald-600'}">${money(Math.max(0,p.remain))}</b></div></div></div>
    <div class="flex flex-wrap gap-2 mt-4 items-center">${printSizeSel()}
    <button class="${BGR}" onclick="A.payDocWa()">Send on WhatsApp</button>
    <button class="${BP}" onclick="A.payDocPrint()">Print / Download PDF</button>
    <button class="${BG}" onclick="A.closeModal()">Close</button></div>`);
}
A.payDocWa=()=>{const d=window._payDoc; if(!d||!d.p.phone) return toast('Registered phone missing','err');
  const txt=`${S.settings.storeName}\n${d.title} ${d.no}\n${d.p.name}\nAmount: ${money(d.p.amount)} (${d.p.mode})\nRemaining due: ${money(Math.max(0,d.p.remain))}${d.paid?'\n✅ PAID':''}`;
  window.open(wa(d.p.phone,txt),'_blank');};
A.payDocPrint=()=>{const size=printSizeGet(); const w=window.open('','_blank');
  const page=size==='58mm'?'58mm auto':size==='80mm'?'80mm auto':size;
  const width=size==='58mm'?'52mm':size==='80mm'?'72mm':size==='A5'?'140mm':'190mm';
  w.document.write(`<html><head><title>${window._payDoc.no}</title><style>@page{size:${page};margin:4mm}body{font-family:sans-serif;width:${width};margin:auto}*{print-color-adjust:exact;-webkit-print-color-adjust:exact}</style></head><body>${$('#payDoc').outerHTML}<script>onload=()=>print()<\/script></body></html>`); w.document.close();};
const _collectForm=A.collectForm, _collectSave=A.collectSave;
A.collectForm=id=>{_collectForm(id); const m=$('#cd_m'); if(m&&![...m.options].some(o=>o.value==='Paid')){m.add(new Option('Bank'));m.add(new Option('Paid'));}};
A.collectSave=async id=>{const c=S.customers.find(x=>x.id===id); const a=num(val('cd_a')),mode=val('cd_m'),prev=num(c.due);
  await _collectSave(id); payPreview('cust',{name:c.name,phone:c.phone,amount:a,mode,prev,remain:prev-a});};
const _supPayForm=A.supPayForm,_supPaySave=A.supPaySave;
A.supPayForm=sid=>{_supPayForm(sid); const m=$('#sp_m'); if(m&&![...m.options].some(o=>o.value==='Paid')){m.add(new Option('Bank'));m.add(new Option('Paid'));}};
A.supPaySave=async sid=>{const s=S.suppliers.find(x=>x.id===sid)||{}; const a=num(val('sp_a')),mode=val('sp_m'),prev=num(s.balance);
  await _supPaySave(sid); payPreview('sup',{name:s.name||'Supplier',phone:s.phone||'',amount:a,mode,prev,remain:prev-a});};
/* wholesale online store */
const isWholesaleShop=()=>new URLSearchParams(location.search).get('type')==='wholesale';
const _renderShop=renderShop;
renderShop=function(){ if(isWholesaleShop()&&SH.items) SH.items.forEach(it=>{ if(!it._wsApplied){ it._retailPrice=it.price; it.price=num(it.wholesale)>0?num(it.wholesale):it.price; it._wsApplied=true; } });
  _renderShop(); };
const _banner1=bannerSettingsCard;
bannerSettingsCard=function(){ const retail=storeLink(), whole=retail+'&type=wholesale';
  return _banner1()+card(`<div class="font-semibold mb-2">🛒 Online Store Links</div>
  <div class="text-sm space-y-2"><div>Retail: <span class="break-all">${esc(retail)}</span> <button class="${BG}" onclick="navigator.clipboard.writeText('${retail}');toast('Copied')">Copy</button></div>
  <div>Wholesale: <span class="break-all">${esc(whole)}</span> <button class="${BG}" onclick="navigator.clipboard.writeText('${whole}');toast('Copied')">Copy</button>
  <a class="${BGR}" target="_blank" href="https://wa.me/?text=${encodeURIComponent('Wholesale store: '+whole)}">WhatsApp Share</a></div></div>`,'mb-4'); };
/* POS price mode + editable total */
S.pos.priceMode=localStorage.getItem('priceMode_'+SID)||'retail';
A.posPriceMode=v=>{ if(S.pos.cart.length && !confirm('Update Cart Rates? Cancel = Keep Existing Rates')){ S.pos.priceMode=v; }
  else { S.pos.priceMode=v; S.pos.cart.forEach(l=>{const it=S.items.find(i=>i.id===l.itemId); if(it) Object.assign(l,posRateFor(it,l.size));}); }
  localStorage.setItem('priceMode_'+SID,v); posRender(); };
function posRateFor(it,key){ if(S.pos.priceMode==='wholesale'&&num(it.wholesale)>0) return {price:num(it.wholesale),mrp:mrpOf(it,key),dtxt:''};
  return posRateDisc(it,key); }
const _posAdd=A.posAdd;
A.posAdd=(id,key)=>{ const before=S.pos.cart.length; _posAdd(id,key);
  const l=S.pos.cart.find(x=>x.itemId===id&&x.size===key); const it=S.items.find(i=>i.id===id);
  if(l&&it&&S.pos.priceMode==='wholesale'){ if(num(it.wholesale)>0) Object.assign(l,posRateFor(it,key)); else toast('Wholesale price নেই — Retail price বসেছে','info'); posRender(); } };
A.posTotalEdit=(i,input)=>{ const l=S.pos.cart[i]; if(!l) return;
  const gross=num(l.price)*num(l.qty); let total=Math.max(0,Math.min(gross,num(input)));
  if(num(input)>gross) toast('Total rate-এর বেশি হতে পারে না — clamp করা হলো','info');
  const disc=Math.max(0,gross-total);
  l.dtxt=(l.dtxt&&String(l.dtxt).includes('%'))?(gross?((disc/gross)*100).toFixed(2)+'%':'0%'):String(Math.round(disc*100)/100);
  posRender(); };
const _posPage=PAGES.pos;
PAGES.pos=()=>{ const r=_posPage(); const x=r.after; r.after=()=>{ x&&x();
  const bar=document.querySelector('.fs-page > div'); if(bar&&!$('#priceModeSel')){
    bar.insertAdjacentHTML('beforeend',`<select id="priceModeSel" class="text-slate-800 rounded-lg px-2 py-1 text-sm font-semibold" onchange="A.posPriceMode(this.value)">
    <option value="retail" ${S.pos.priceMode==='retail'?'selected':''}>Retail Price</option>
    <option value="wholesale" ${S.pos.priceMode==='wholesale'?'selected':''}>Wholesale Price</option></select>
    <span class="flex items-center gap-1 text-sm">Print ${printSizeSel()}</span>`); } };
  return r; };
/* password reset, locked registered phone */
A.resetPwShare=(name,role,phone,email,uid)=>{ window._rpw={name,role,phone,email,uid};
  const ok=String(phone||'').replace(/\D/g,'').length>=10;
  modal('Reset & Share Password',`<div class="space-y-3 text-sm">
  <div><b>${esc(name)}</b> • ${esc(role)}</div>
  <div><label class="${LBL}">Registered Phone (locked)</label><input class="${IN}" value="${esc(phone||'')}" readonly></div>
  ${ok?'':'<div class="text-red-600 font-bold">Registered phone missing</div>'}
  <div><label class="${LBL}">Login Email/ID</label><input class="${IN}" value="${esc(email||'')}" readonly></div>
  <div><label class="${LBL}">New Password</label><div class="flex gap-1"><input id="rpw_new" class="${IN}"><button class="${BG}" onclick="document.getElementById('rpw_new').value=Math.random().toString(36).slice(2,10)">Auto Generate</button></div></div>
  <div class="flex gap-2"><button class="${BP}" onclick="A.resetPwSave()">Save New Password</button>
  <button id="rpw_send" class="${BGR}" ${ok?'':'disabled style="opacity:.5"'} onclick="A.resetPwSend()">Send on WhatsApp</button></div>
  <div class="text-xs text-slate-500">Save করলে reset request ও audit log সেভ হবে; Auth password বদলাতে backend/Admin SDK লাগে।</div></div>`); };
A.resetPwSave=()=>run(async()=>{ const p=val('rpw_new').trim(); if(p.length<6) throw new Error('কমপক্ষে ৬ অক্ষরের password দিন');
  window._rpw.password=p;
  await addDoc(scol('password_resets'),{...window._rpw,storeId:SID,by:S.user.email,ts:Date.now(),status:'pending_backend'}).catch(()=>{});
  toast('Save হয়েছে — এবার WhatsApp-এ পাঠান'); });
A.resetPwSend=()=>{ const r=window._rpw; if(!r.password) return toast('আগে Save New Password চাপুন','err');
  window.open(wa(r.phone,`RAK-Book Login\nID: ${r.email}\nNew Password: ${r.password}\nLogin: ${base()}`),'_blank'); };

/* ===== v1.3.1: renderInvoice(invoiceData, tenantConfig) 4 sizes x 4 templates ===== */
function renderInvoice(inv,cfg={}){
  const paper=['58mm','80mm','A5','A4'].includes(cfg.paperSize)?cfg.paperSize:'80mm';
  const style=['compact','classic','modern','gst_pro'].includes(cfg.templateStyle)?cfg.templateStyle:'classic';
  const th=paper==='58mm'||paper==='80mm';
  const W={'58mm':'58mm','80mm':'80mm','A5':'148mm','A4':'210mm'}[paper];
  const page={'58mm':'58mm auto','80mm':'80mm auto','A5':'A5 portrait','A4':'A4 portrait'}[paper];
  const margin={'58mm':'2mm','80mm':'3mm','A5':'8mm','A4':'10mm'}[paper];
  const rs=n=>'Rs. '+num(n).toFixed(2);
  const prev=num(inv.previousDue), net=num(inv.total)+prev-num(inv.paid);
  const accent=style==='modern'?'#4f46e5':style==='gst_pro'?'#0f766e':'#111';
  const items=(inv.items||[]).map((l,i)=>{
    const amt=num(l.amount??(num(l.rate)*num(l.qty)-num(l.discount)));
    if(th) return `<div style="padding:4px 0;border-bottom:1px dashed #999">
      <div style="display:flex;justify-content:space-between;gap:6px"><span style="font-weight:600">${esc(l.name)}</span><b>${rs(amt)}</b></div>
      <div style="font-size:11px;color:#444">${cfg.showQtyPerItem!==false?'Qty: '+num(l.qty):''} ${cfg.showMRP&&num(l.mrp)?' MRP: '+rs(l.mrp):''}</div></div>`;
    return `<tr><td>${i+1}</td><td>${esc(l.name)}${style==='gst_pro'&&l.hsn?'<div style="font-size:10px">HSN '+esc(l.hsn)+'</div>':''}</td>
      <td style="text-align:right">${num(l.qty)}</td><td style="text-align:right">${rs(l.rate)}</td>
      ${cfg.showItemDiscount?`<td style="text-align:right">${rs(l.discount)}</td>`:''}
      <td style="text-align:right"><b>${rs(amt)}</b></td></tr>`;
  }).join('');
  const prevLine=prev>0?`<div class="row"><span>Previous Due</span><b>${rs(prev)}</b></div>`
    :prev<0?`<div class="row"><span>Advance / Credit</span><b>${rs(-prev)}</b></div>`
    :(cfg.showPreviousDue?`<div class="row"><span>Previous Due</span><b>${rs(0)}</b></div>`:'');
  return `<style>
  @page{size:${page};margin:${margin}}
  @media print{body>*{display:none!important}#rakInvoice{display:block!important}button{display:none!important}}
  #rakInvoice{width:${W};max-width:100%;margin:auto;font-family:${style==='compact'?'monospace':'Arial,sans-serif'};font-size:${th?12:13}px;color:#111}
  #rakInvoice .row{display:flex;justify-content:space-between;padding:2px 0}
  #rakInvoice table{width:100%;border-collapse:collapse}
  #rakInvoice thead{display:table-header-group}
  #rakInvoice th,#rakInvoice td{border-bottom:1px solid #ddd;padding:5px;text-align:left}
  *{print-color-adjust:exact;-webkit-print-color-adjust:exact}</style>
  <div id="rakInvoice" class="tpl-${style}">
    <div style="text-align:center;border-bottom:2px solid ${accent};padding-bottom:6px">
      <div style="font-size:${th?17:22}px;font-weight:900;color:${accent}">${esc(inv.storeName||'')}</div>
      <div style="font-size:11px">${esc(inv.address||'')}</div>
      <div style="font-size:11px">${inv.phone?'Ph: '+esc(inv.phone):''} ${!th&&inv.gstin?' GSTIN: '+esc(inv.gstin):''}</div>
    </div>
    <div class="row"><span>Bill No: <b>${esc(inv.billNo||'')}</b></span><span>${esc(inv.dateTime||'')}</span></div>
    ${inv.customerName?`<div>Customer: <b>${esc(inv.customerName)}</b> ${esc(inv.customerPhone||'')}</div>`:''}
    ${th?`<div style="margin-top:6px">${items}</div>`
      :`<table><thead><tr><th>#</th><th>Item</th><th style="text-align:right">Qty</th><th style="text-align:right">Rate</th>${cfg.showItemDiscount?'<th style="text-align:right">Disc</th>':''}<th style="text-align:right">Amount</th></tr></thead><tbody>${items}</tbody></table>`}
    <div style="border-top:2px solid ${accent};margin-top:8px;padding-top:6px">
      <div class="row"><span>Bill Amount / Final Price</span><b>${rs(inv.total)}</b></div>
      <div class="row"><span>Paid (${esc(inv.payMode||'Cash')})</span><b>${rs(inv.paid)}</b></div>
      ${cfg.showBalanceToday!==false?`<div class="row"><span>Balance (Today)</span><b>${rs(num(inv.total)-num(inv.paid))}</b></div>`:''}
      ${prevLine}
      <div class="row" style="font-size:${th?16:19}px;font-weight:900;border-top:1px solid #111;margin-top:4px;padding-top:5px">
        <span>${net<0?'Advance Balance':'Net Due'}</span><span>${rs(Math.abs(net))}</span></div>
      ${cfg.showSavings&&num(inv.saved)>0?`<div class="row" style="color:#15803d;font-weight:700"><span>YOU SAVED</span><span>${rs(inv.saved)}</span></div>`:''}
    </div>
    ${cfg.showQR&&inv.qrHtml?`<div style="text-align:center;margin-top:8px">${inv.qrHtml}<div style="font-size:11px">Scan to pay ${rs(Math.max(0,net))} (UPI)</div></div>`:''}
    ${!th?`<div style="display:flex;justify-content:space-between;margin-top:18px;font-size:11px">
      <div>${inv.bankDetails?esc(inv.bankDetails):''}<div>${esc(inv.terms||'')}</div></div>
      <div style="text-align:center">___________<div>Signature</div></div></div>`:''}
    <div style="text-align:center;font-size:11px;margin-top:8px">${esc(inv.footer||'Thank you! Visit again')}</div>
  </div>`;
}
function saleToInvoice(s){ const T=billTot(s); const paid=num(s.payments?.cash)+num(s.payments?.upi)+num(s.payments?.card);
  return {storeName:S.settings.storeName,address:S.settings.address,phone:S.settings.phone,gstin:S.settings.gstin,
   billNo:s.no,dateTime:fdt(s.ts),customerName:s.customerName,customerPhone:s.customerPhone,
   items:(s.lines||[]).map(l=>({name:l.name,qty:l.qty,rate:l.price,mrp:l.mrp,discount:Math.max(0,num(l.price)*num(l.qty)-lineAmt(l)),amount:lineAmt(l),hsn:l.hsn})),
   total:s.total,paid,payMode:s.payMode,previousDue:num(s.prevDue),saved:T.saved,footer:S.settings.footer,
   bankDetails:S.settings.showBank?[S.settings.bankName,S.settings.bankAcc,S.settings.bankIfsc].filter(Boolean).join(' • '):''}; }
function tenantPrintCfg(){ return {paperSize:S.settings.paperSize||printSizeGet(),templateStyle:S.settings.templateStyle||'classic',
  showQtyPerItem:true,showMRP:true,showItemDiscount:!!S.settings.showItemDiscount,showBalanceToday:true,
  showPreviousDue:!!S.settings.showPreviousDue,showSavings:true,showQR:true}; }
A.invoicePreview=id=>{ const s=S.sales.find(x=>x.id===id)||LAST.sale; if(!s) return toast('Bill পাওয়া যায়নি','err');
  modal('Invoice Preview',renderInvoice(saleToInvoice(s),tenantPrintCfg())+
   `<div class="flex flex-wrap gap-2 mt-4 items-center">${printSizeSel()}
    <select class="${IN} !w-auto" onchange="A.templateStyleSet(this.value)">${['compact','classic','modern','gst_pro'].map(x=>`<option ${tenantPrintCfg().templateStyle===x?'selected':''}>${x}</option>`).join('')}</select>
    <button class="${BP}" onclick="A.invoicePrintNew('${s.id}')">Print</button>
    <button class="${BG}" onclick="A.closeModal()">Close</button></div>`); };
A.templateStyleSet=v=>run(async()=>{ S.settings.templateStyle=v;
  await setDoc(sdoc('meta','settings'),{templateStyle:v},{merge:true}); toast('Template: '+v); });
A.invoicePrintNew=id=>{ const s=S.sales.find(x=>x.id===id)||LAST.sale; const cfg={...tenantPrintCfg(),paperSize:printSizeGet()};
  const w=window.open('','_blank'); w.document.write('<html><head><title>Bill '+esc(s.no)+'</title></head><body>'+
   renderInvoice(saleToInvoice(s),cfg)+'<script>onload=()=>print()<\/script></body></html>'); w.document.close(); };
const _banner2=bannerSettingsCard;
bannerSettingsCard=function(){ return _banner2()+card(`<div class="font-semibold mb-2">🖨 Invoice Print Settings</div>
 <div class="flex flex-wrap gap-2 items-center"><span>Paper</span>${printSizeSel()}
 <span>Template</span><select class="${IN} !w-auto" onchange="A.templateStyleSet(this.value)">${['compact','classic','modern','gst_pro'].map(x=>`<option ${tenantPrintCfg().templateStyle===x?'selected':''}>${x}</option>`).join('')}</select>
 <button class="${BG}" onclick="A.invoicePreview()">Preview Last Bill</button></div>`,'mb-4'); };
