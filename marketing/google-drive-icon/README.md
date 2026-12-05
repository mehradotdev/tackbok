# Google Drive app icon

Icons for the Drive API's **Drive UI Integration** tab in Google Cloud Console.
With them, Tackbok shows its logo and a description in Drive → Settings → Manage
apps, instead of a blank square.

`tackbok-{256,128,64,32,16}.png` are made from
`apps/mobile/assets/icons/ios-light.png`, with transparent rounded corners
(radius 230 of 1024) so they look like an app icon. To rebuild them:

```sh
R=230
ffmpeg -y -i apps/mobile/assets/icons/ios-light.png \
  -vf "format=rgba,geq=r='r(X,Y)':g='g(X,Y)':b='b(X,Y)':a='if(gt(pow(max(max($R-X,X-(W-1-$R)),0),2)+pow(max(max($R-Y,Y-(H-1-$R)),0),2),$R*$R),0,255)'" \
  /tmp/drive-icon-1024.png
for s in 256 128 64 32 16; do
  ffmpeg -y -i /tmp/drive-icon-1024.png -vf "scale=w=${s}:h=${s}:flags=lanczos" \
    -pix_fmt rgba "marketing/google-drive-icon/tackbok-${s}.png"
done
```

Form values (entered 2026-12-05):

- **Application name:** Tackbok
- **Short description:** Gratitude journal backups
- **Long description:** Tackbok backs up your gratitude journal to a hidden app
  folder in your Google Drive. Only the Tackbok app can open it. Deleting this
  app data deletes your cloud backup.
- **Open URL** (required by the form, unused because no file types are set):
  `https://tackbok.org`
- Every checkbox stays off, and the MIME type and extension fields stay empty.
