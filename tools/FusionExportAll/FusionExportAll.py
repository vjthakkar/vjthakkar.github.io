# Exports every design in the listed Fusion projects for the portfolio.
# Output: ~/repos/portfolio/assets/fusion/<project>/<design>/{model.step, model.stl, view-*.png, versions/*.png, timeline.json}
import adsk.core, adsk.fusion, traceback, os, json, re

OUT = os.path.expanduser('~/repos/portfolio/assets/fusion')
PROJECTS = None   # None = every project in the active hub

def safe(s):
    return re.sub(r'[^A-Za-z0-9._-]+', '_', s).strip('_')[:80] or 'untitled'

def save_views(app, folder):
    vp = app.activeViewport
    shots = [('iso', adsk.core.ViewOrientations.IsoTopRightViewOrientation),
             ('front', adsk.core.ViewOrientations.FrontViewOrientation),
             ('top', adsk.core.ViewOrientations.TopViewOrientation)]
    for name, ori in shots:
        try:
            cam = vp.camera
            cam.viewOrientation = ori
            cam.isFitView = True
            cam.isSmoothTransition = False
            vp.camera = cam
            adsk.doEvents()
            vp.saveAsImageFile(os.path.join(folder, f'view-{name}.png'), 1600, 1100)
        except Exception:
            pass

def timeline_log(design):
    items = []
    try:
        tl = design.timeline
        for i in range(tl.count):
            it = tl.item(i)
            ent = None
            try: ent = it.entity
            except Exception: pass
            items.append({
                'index': i,
                'name': it.name,
                'type': (ent.objectType.split('::')[-1] if ent else ''),
                'suppressed': it.isSuppressed,
                'group': it.isGroup,
            })
    except Exception:
        pass
    comps = []
    try:
        for c in design.allComponents:
            comps.append({'name': c.name, 'bodies': c.bRepBodies.count, 'sketches': c.sketches.count})
    except Exception:
        pass
    return {'timeline': items, 'components': comps}

def export_design(app, df, folder, log):
    os.makedirs(folder, exist_ok=True)
    # version thumbnails, oldest first
    try:
        vdir = os.path.join(folder, 'versions'); os.makedirs(vdir, exist_ok=True)
        vers = df.versions
        for i in range(vers.count):
            v = vers.item(i)
            try:
                fut = v.thumbnail
                for _ in range(200):
                    if fut.state != adsk.core.FutureStates.ProcessingFutureState: break
                    adsk.doEvents()
                if fut.dataObject:
                    fut.dataObject.saveToFile(os.path.join(vdir, f'v{v.versionNumber:03d}.png'))
            except Exception:
                pass
    except Exception:
        pass
    doc = app.documents.open(df, True)
    try:
        design = adsk.fusion.Design.cast(app.activeProduct)
        if not design:
            return
        em = design.exportManager
        root = design.rootComponent
        try:
            em.execute(em.createSTEPExportOptions(os.path.join(folder, 'model.step'), root))
        except Exception as e: log.append(f'step fail {df.name}: {e}')
        try:
            o = em.createSTLExportOptions(root, os.path.join(folder, 'model.stl'))
            o.meshRefinement = adsk.fusion.MeshRefinementSettings.MeshRefinementMedium
            o.isBinaryFormat = True
            em.execute(o)
        except Exception as e: log.append(f'stl fail {df.name}: {e}')
        save_views(app, folder)
        meta = timeline_log(design)
        meta.update({'name': df.name, 'created': df.dateCreated, 'modified': df.dateModified,
                     'versions': df.versionNumber, 'description': df.description})
        with open(os.path.join(folder, 'timeline.json'), 'w') as f:
            json.dump(meta, f, indent=1)
    finally:
        doc.close(False)

def walk(app, folder_obj, out_dir, log, seen):
    for i in range(folder_obj.dataFiles.count):
        df = folder_obj.dataFiles.item(i)
        if df.fileExtension not in ('f3d', 'f3z'):
            continue
        key = df.id
        if key in seen: continue
        seen.add(key)
        name = safe(df.name)
        target = os.path.join(out_dir, name)
        n = 2
        while os.path.exists(os.path.join(target, 'timeline.json')):
            target = os.path.join(out_dir, f'{name}_{n}'); n += 1
        try:
            export_design(app, df, target, log)
            log.append(f'ok {df.name} -> {target}')
        except Exception:
            log.append(f'fail {df.name}: {traceback.format_exc()[-300:]}')
        with open(os.path.join(OUT, 'export-log.txt'), 'w') as f:
            f.write('\n'.join(log))
    for i in range(folder_obj.dataFolders.count):
        sub = folder_obj.dataFolders.item(i)
        walk(app, sub, os.path.join(out_dir, safe(sub.name)), log, seen)

def run(context):
    app = adsk.core.Application.get(); ui = app.userInterface
    try:
        os.makedirs(OUT, exist_ok=True)
        log, seen = [], set()
        hub = app.data.activeHub
        for i in range(hub.dataProjects.count):
            p = hub.dataProjects.item(i)
            if PROJECTS and p.name not in PROJECTS: continue
            walk(app, p.rootFolder, os.path.join(OUT, safe(p.name)), log, seen)
        ui.messageBox(f'Portfolio export finished: {len([l for l in log if l.startswith("ok")])} designs.\nSaved in {OUT}')
    except Exception:
        ui.messageBox('Export failed:\n' + traceback.format_exc())
