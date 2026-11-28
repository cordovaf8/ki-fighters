import fs from 'node:fs';
import sharp from 'sharp';
const poses=['idle0','idle1','shoot','charge','beam','punch','hurt','block','power','special','punchBack','uppercut'];
const dir='assets/characters/goro';fs.mkdirSync(dir,{recursive:true});
const imports=[],entries=[];
for(let form=0;form<3;form++){
 const sheet=`${dir}/form-${form}-sheet.png`,m=await sharp(sheet).metadata();
 for(let i=0;i<poses.length;i++){
  const col=i%4,row=Math.floor(i/4),left=Math.round(col*m.width/4),top=Math.round(row*m.height/3);
  const file=`${dir}/form-${form}-${poses[i]}.png`;
  await sharp(sheet).extract({left,top,width:Math.round((col+1)*m.width/4)-left,height:Math.round((row+1)*m.height/3)-top}).png().toFile(file);
  const name=`goro_${form}_${poses[i]}`;imports.push(`import ${name} from '../../${file}';`);entries.push(` '${`goro-form-${form}-${poses[i]}`}': ${name}`);
 }
}
fs.writeFileSync('src/assets/goro-images.js',imports.join('\n')+'\nexport const goroImages={\n'+entries.join(',\n')+'\n};\n');
console.log('Prepared 36 Goro poses across three forms.');
