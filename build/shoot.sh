# all test pictures, three browsers side by side
node shots.mjs aerial,diag,south,front,night,annex,east,eastnight > cache/s1.txt 2>&1 & 
node shots.mjs nw,corner,roof,stairhead,gate,park,salon,salon2,void,women,suite > cache/s2.txt 2>&1 &
node shots.mjs bath,kitchen,bed,dressing,living,suiteup,gym,games,kup,terr,guest,stairs,cut0,cut1 > cache/s3.txt 2>&1 & wait
cat cache/s1.txt cache/s2.txt cache/s3.txt | cut -c1-500
python sheet.py cache/A.jpg aerial diag south front night annex & python sheet.py cache/B.jpg east eastnight nw corner roof stairhead gate park & python sheet.py cache/C.jpg salon salon2 void women suite bath kitchen bed & python sheet.py cache/D.jpg dressing living suiteup gym games kup terr guest & python sheet.py cache/E.jpg stairs cut0 cut1 park & wait
