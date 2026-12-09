open('web/story.js','w').write(''.join(open(f).read()+'\n' for f in ['head4.js','mid.js','cards3.js','cards4.js','body4.js','tail4.js']))
print('story.js assembled')
